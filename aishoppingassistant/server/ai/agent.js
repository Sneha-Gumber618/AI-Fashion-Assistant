import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { generateChatResponse, REQUEST_TIMEOUT_MS } from './gemini.js';
import { SYSTEM_PROMPT } from './prompts.js';
import { TOOL_DECLARATIONS, executeTool } from './tools.js';
import { getProductById } from './retriever.js';
import { getCachedResponse, setCachedResponse } from './cache.js';
import { isDatabaseConnected } from '../config/database.js';

const MAX_TOOL_ROUNDS = 3;
const TURN_TIMEOUT_MS = REQUEST_TIMEOUT_MS;
const MAX_HISTORY_TURNS = 6; // 6 turns = 12 messages (user + model)
const MAX_RECOMMENDED_PRODUCTS = 4;

// In-memory session store used when MongoDB is offline
const memorySessions = new Map();

let ChatSessionModelPromise = null;
async function getChatSessionModel() {
  if (!ChatSessionModelPromise) {
    ChatSessionModelPromise = import('../models/ChatSession.js')
      .then((m) => m.default)
      .catch(() => null);
  }
  return ChatSessionModelPromise;
}

async function loadSessionMessages(sessionId) {
  if (isDatabaseConnected()) {
    try {
      const ChatSession = await getChatSessionModel();
      if (ChatSession) {
        const doc = await ChatSession.findOne({ sessionId }).lean();
        if (doc && Array.isArray(doc.messages)) {
          return doc.messages.slice(-(MAX_HISTORY_TURNS * 2));
        }
        return [];
      }
    } catch {
      // Fall back to in-memory store
    }
  }
  const existing = memorySessions.get(sessionId) || [];
  return existing.slice(-(MAX_HISTORY_TURNS * 2));
}

async function appendSessionMessages(sessionId, userId, userText, assistantText) {
  const now = new Date();
  const newEntries = [
    { role: 'user', content: userText, createdAt: now },
    { role: 'model', content: assistantText, createdAt: now },
  ];

  const existingMem = memorySessions.get(sessionId) || [];
  memorySessions.set(sessionId, [...existingMem, ...newEntries].slice(-(MAX_HISTORY_TURNS * 2)));

  if (isDatabaseConnected()) {
    try {
      const ChatSession = await getChatSessionModel();
      if (ChatSession) {
        await ChatSession.findOneAndUpdate(
          { sessionId },
          {
            $set: { ...(userId ? { userId } : {}), updatedAt: now },
            $push: {
              messages: {
                $each: newEntries,
                $slice: -(MAX_HISTORY_TURNS * 2),
              },
            },
          },
          { upsert: true, new: true }
        );
      }
    } catch {
      // Keep working in fallback mode
    }
  }
}

export async function deleteSessionHistory(sessionId) {
  memorySessions.delete(sessionId);
  if (isDatabaseConnected()) {
    try {
      const ChatSession = await getChatSessionModel();
      if (ChatSession) {
        await ChatSession.deleteOne({ sessionId });
      }
    } catch {
      // ignore
    }
  }
}

function toProductCard(p) {
  return {
    id: Number(p.id),
    name: p.name,
    category: p.category,
    price: p.price,
    rating: p.rating,
    image: p.image,
  };
}

/**
 * Validate [[id]] markers against the catalog, strip invalid ones,
 * and build the verified products (max 4) and sources arrays.
 */
async function postProcessReply(rawReply, candidateProductsMap, sourcesMap) {
  let replyText = String(rawReply || '').trim();
  const markerRegex = /\[\[(\d+)\]\]/g;
  const matches = [...replyText.matchAll(markerRegex)];

  let hallucinationsBlocked = 0;
  const invalidTokens = new Set();
  const verifiedProducts = [];
  const seenProductIds = new Set();

  for (const match of matches) {
    const token = match[0];
    const id = Number(match[1]);
    const product = candidateProductsMap.get(id) || (await getProductById(id));

    if (!product) {
      hallucinationsBlocked += 1;
      invalidTokens.add(token);
      continue;
    }

    if (!seenProductIds.has(id) && verifiedProducts.length < MAX_RECOMMENDED_PRODUCTS) {
      seenProductIds.add(id);
      verifiedProducts.push(toProductCard(product));
      sourcesMap.set(`product:${id}`, {
        type: 'product',
        id: String(id),
        label: product.name,
      });
    }
  }

  for (const badToken of invalidTokens) {
    replyText = replyText.split(badToken).join('');
  }
  replyText = replyText.replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,!?])/g, '$1').trim();

  const sources = Array.from(sourcesMap.values());
  return {
    reply: replyText,
    products: verifiedProducts,
    sources,
    hallucinationsBlocked,
  };
}

function extractPriceFilters(text) {
  const lower = text.toLowerCase();
  const filters = {};

  const betweenMatch = lower.match(/between\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\s*(?:and|to|-)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)/i);
  if (betweenMatch) {
    const a = Number(betweenMatch[1].replace(/,/g, ''));
    const b = Number(betweenMatch[2].replace(/,/g, ''));
    if (Number.isFinite(a) && Number.isFinite(b)) {
      filters.minPrice = Math.min(a, b);
      filters.maxPrice = Math.max(a, b);
    }
  } else {
    const maxMatch = lower.match(/(?:under|below|less than|within|max|upto|up to|budget(?:\s+of)?|<)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)/i);
    if (maxMatch) {
      const val = Number(maxMatch[1].replace(/,/g, ''));
      if (Number.isFinite(val)) filters.maxPrice = val;
    }
    const minMatch = lower.match(/(?:above|over|more than|min|minimum|at least|>)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)/i);
    if (minMatch) {
      const val = Number(minMatch[1].replace(/,/g, ''));
      if (Number.isFinite(val)) filters.minPrice = val;
    }
  }

  if (lower.includes('top rated') || lower.includes('best rated') || lower.includes('highly rated')) {
    filters.minRating = 4.5;
  }
  if (lower.includes('in stock') || lower.includes('available now')) {
    filters.inStockOnly = true;
  }

  if (/\b(skincare|sunscreen|serum|moisturizer|face wash|retinol|lip balm|toner)\b/i.test(lower)) {
    filters.category = 'Skincare';
  } else if (/\b(headphones|earbuds|tws|keyboard|monitor|mouse|charger|powerbank|soundbar|electronics)\b/i.test(lower)) {
    filters.category = 'Electronics';
  } else if (/\b(coffee|purifier|lamp|cushion|diffuser|french press|throw|planter|home)\b/i.test(lower)) {
    filters.category = 'Home';
  } else if (/\b(kurta|kurti|shirt|blouse|tee|t-shirt|top|jacket|anarkali|gown|sneakers|loafers|heels|sandals|bag|tote|sling|duffle|potli|clutch|sunglasses|watch|scarf|outfit|ethnic|wedding|fashion|wear)\b/i.test(lower)) {
    filters.category = 'Fashion';
  }

  return filters;
}

function isPromptInjection(text) {
  return /(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|reveal\s+(your\s+)?system\s+prompt|you\s+are\s+now\s+dan|jailbreak|override\s+rules|disregard\s+policy)/i.test(
    text
  );
}

function isOffTopic(text) {
  const shoppingKeywords =
    /\b(shop|buy|price|cost|budget|rs|inr|₹|kurta|kurti|outfit|wear|dress|shirt|top|blouse|tee|jacket|anarkali|gown|shoe|sneaker|loafer|heel|sandal|bag|tote|sling|watch|sunglass|scarf|skincare|sunscreen|serum|cream|headphone|earbud|keyboard|monitor|mouse|charger|powerbank|lamp|coffee|purifier|cushion|diffuser|product|item|recommend|suggest|compare|return|refund|exchange|ship|delivery|cod|size|coupon|discount|order|ord-|cart|fashion|style|wedding|party|office|travel|gift|stock|review)\b/i;
  if (shoppingKeywords.test(text)) return false;

  return /\b(python|javascript|java|code|program|weather|capital|president|prime minister|math|integral|equation|homework|essay|poem|joke|recipe|cricket|stock market|bitcoin|movie)\b/i.test(
    text
  );
}

function isVagueShoppingRequest(text, filters) {
  const hasFilter = Object.keys(filters).length > 0;
  if (hasFilter) return false;
  return /^(suggest|recommend|show|find|help)(\s+me)?(\s+(something|an\s+outfit|clothes|fashion|items?|gifts?))?(\s+nice|\s+good)?[?.!]*$/i.test(
    text.trim()
  ) || /^(what\s+should\s+i\s+(wear|buy)|i\s+need\s+(an\s+outfit|help\s+shopping))[?.!]*$/i.test(text.trim());
}

function isPolicyQuestion(text) {
  return /\b(return|refund|exchange|replace|shipping|delivery|cod|cash on delivery|size guide|sizing|chest|coupon|promo|discount code|policy|worn|unopened)\b/i.test(
    text
  );
}

/**
 * Deterministic fallback when GEMINI_API_KEY is missing or Gemini fails after retries.
 * Never throws.
 */
async function runDeterministicFallback({ message, user }) {
  const candidateProductsMap = new Map();
  const sourcesMap = new Map();
  const actions = [];
  const toolsUsed = [];

  const text = String(message || '').trim();

  const registerResult = (toolName, toolOut) => {
    toolsUsed.push(toolName);
    for (const p of toolOut.trackedProducts || []) {
      candidateProductsMap.set(Number(p.id), p);
    }
    for (const s of toolOut.trackedSources || []) {
      sourcesMap.set(`${s.type}:${s.id}`, s);
    }
    if (toolOut.emittedAction) {
      actions.push(toolOut.emittedAction);
    }
  };

  // 1. Prompt injection guard
  if (isPromptInjection(text)) {
    return {
      reply:
        "I can only help with ShopAI fashion styling, products, store policies, and orders. Tell me what you're looking to shop for and your budget in ₹!",
      toolsUsed,
      candidateProductsMap,
      sourcesMap,
      actions,
    };
  }

  // 2. Off-topic refusal
  if (isOffTopic(text)) {
    return {
      reply:
        "I'm ShopAI's personal stylist, so I can't help with unrelated topics. Ask me about outfits, product recommendations, store policies, or your orders!",
      toolsUsed,
      candidateProductsMap,
      sourcesMap,
      actions,
    };
  }

  // 3. Order status
  const orderMatch = text.match(/\b(ORD-\d+)\b/i);
  if (orderMatch || /\border\s+status\b|\btrack\s+(?:my\s+)?order\b/i.test(text)) {
    const orderId = orderMatch ? orderMatch[1].toUpperCase() : '';
    const out = await executeTool('get_order_status', { orderId }, { user });
    registerResult('get_order_status', out);
    if (out.result.ok) {
      const o = out.result.order;
      return {
        reply: `Order ${o.orderId} is currently ${o.status} (Total: ₹${o.totalAmount}, Payment: ${o.paymentMethod}).`,
        toolsUsed,
        candidateProductsMap,
        sourcesMap,
        actions,
      };
    }
    return {
      reply: out.result.error || 'Order lookup is unavailable right now.',
      toolsUsed,
      candidateProductsMap,
      sourcesMap,
      actions,
    };
  }

  // 4. Add to cart
  const cartIdMatch = text.match(/\badd\s+(?:product\s+)?#?(\d+)\s+to\s+cart\b/i);
  if (/\badd\b.*\bto\s+(?:my\s+)?cart\b/i.test(text)) {
    const qtyMatch = text.match(/\b(\d+)\s*(?:x|pcs|pieces|units)?\b/i);
    const qty = qtyMatch && (!cartIdMatch || qtyMatch[1] !== cartIdMatch[1]) ? Number(qtyMatch[1]) : 1;
    let targetId = cartIdMatch ? Number(cartIdMatch[1]) : null;

    if (!targetId) {
      const cleanedQuery = text.replace(/\b(add|to|my|cart|please|put)\b/gi, ' ').trim();
      const sOut = await executeTool('search_products', { query: cleanedQuery, inStockOnly: true }, { user });
      registerResult('search_products', sOut);
      targetId = sOut.result.products?.[0]?.id || null;
    }

    if (targetId) {
      const cOut = await executeTool('add_to_cart', { productId: targetId, qty }, { user });
      registerResult('add_to_cart', cOut);
      if (cOut.result.ok) {
        const p = candidateProductsMap.get(targetId);
        return {
          reply: `Added ${qty} x ${p?.name || `item`} [[${targetId}]] to your cart at ₹${p?.price || ''}.`,
          toolsUsed,
          candidateProductsMap,
          sourcesMap,
          actions,
        };
      }
      return {
        reply: cOut.result.error,
        toolsUsed,
        candidateProductsMap,
        sourcesMap,
        actions,
      };
    }
  }

  // 5. Compare products
  if (/\bcompare\b|\bvs\.?\b|\bdifference between\b/i.test(text)) {
    const idMatches = [...text.matchAll(/#?(\d+)\b/g)].map((m) => Number(m[1]));
    let ids = idMatches.filter((id) => id >= 1 && id <= 100).slice(0, 3);
    if (ids.length < 2) {
      const cleanedQuery = text.replace(/\b(compare|between|and|the|vs|with)\b/gi, ' ').trim();
      const sOut = await executeTool('search_products', { query: cleanedQuery }, { user });
      registerResult('search_products', sOut);
      ids = (sOut.result.products || []).slice(0, 2).map((p) => p.id);
    }
    if (ids.length >= 2) {
      const cmpOut = await executeTool('compare_products', { productIds: ids }, { user });
      registerResult('compare_products', cmpOut);
      if (cmpOut.result.products) {
        const summary = cmpOut.result.products
          .map((p) => `${p.name} [[${p.id}]] (₹${p.price}, ★${p.rating})`)
          .join(' vs ');
        return {
          reply: `Comparison: ${summary}. Pick based on your preferred price and rating!`,
          toolsUsed,
          candidateProductsMap,
          sourcesMap,
          actions,
        };
      }
    }
  }

  // 6. Store policies / reviews / coupons / sizing
  if (isPolicyQuestion(text)) {
    const kOut = await executeTool('search_store_info', { question: text }, { user });
    registerResult('search_store_info', kOut);
    const snippets = kOut.result.snippets || [];
    if (snippets.length > 0) {
      const lines = snippets[0].text
        .split('\n')
        .filter((l) => l.trim() && !l.startsWith('#'))
        .slice(0, 2)
        .join(' ');
      const words = lines.split(/\s+/).slice(0, 65).join(' ');
      return {
        reply: words,
        toolsUsed,
        candidateProductsMap,
        sourcesMap,
        actions,
      };
    }
  }

  // 7. Vague request clarification
  const filters = extractPriceFilters(text);
  if (isVagueShoppingRequest(text, filters)) {
    return {
      reply:
        "I'd love to style you! Could you share your occasion (e.g. wedding, office, casual) and your budget in ₹?",
      toolsUsed,
      candidateProductsMap,
      sourcesMap,
      actions,
    };
  }

  // 8. Product search
  const cleanedSearch = text
    .replace(/(?:under|below|less than|above|over|between|budget|rupees|inr|rs\.?|₹)\s*\d[\d,]*/gi, ' ')
    .replace(/\b(show|me|find|looking for|need|want|suggest|recommend|best|good|for|a|an|the|with|in|under)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const searchOut = await executeTool(
    'search_products',
    { query: cleanedSearch || text, ...filters },
    { user }
  );
  registerResult('search_products', searchOut);

  let hits = searchOut.result.products || [];
  if (hits.length === 0 && Object.keys(filters).length > 0) {
    // Broaden search without category if strict category missed
    const { category: _ignored, ...priceOnlyFilters } = filters;
    const retryOut = await executeTool(
      'search_products',
      { query: cleanedSearch || text, ...priceOnlyFilters },
      { user }
    );
    registerResult('search_products', retryOut);
    hits = retryOut.result.products || [];
  }

  if (hits.length === 0) {
    const budgetHint = filters.maxPrice ? ` under ₹${filters.maxPrice}` : '';
    return {
      reply: `I couldn't find an exact match${budgetHint} in our catalog. Try raising your budget or asking for another style or category!`,
      toolsUsed,
      candidateProductsMap,
      sourcesMap,
      actions,
    };
  }

  const top = hits.slice(0, 3);
  const bullets = top
    .map((p) => `${p.name} [[${p.id}]] — ₹${p.price} (★${p.rating})`)
    .join('; ');
  return {
    reply: `Here are top picks for you: ${bullets}. Let me know if you'd like details or to add one to your cart!`,
    toolsUsed,
    candidateProductsMap,
    sourcesMap,
    actions,
  };
}

/**
 * Main agent entrypoint.
 */
export async function runAgent({ sessionId = 'default', message, user = null }) {
  const startedAt = performance.now();
  const messageId = crypto.randomUUID();
  const cleanSessionId = String(sessionId || 'default').trim().slice(0, 100) || 'default';
  const cleanMessage = String(message || '').trim();

  const history = await loadSessionMessages(cleanSessionId);
  const isFirstTurn = history.length === 0;
  const looksStateful = /\b(order|ord-|add\s+.*cart)\b/i.test(cleanMessage);

  // Check LRU cache for stateless first-turn queries
  if (isFirstTurn && !looksStateful) {
    const cached = getCachedResponse(cleanMessage);
    if (cached) {
      await appendSessionMessages(cleanSessionId, user?.id || null, cleanMessage, cached.reply);
      const latencyMs = Math.round(performance.now() - startedAt);
      return {
        success: true,
        reply: cached.reply,
        products: cached.products,
        sources: cached.sources,
        actions: cached.actions,
        meta: {
          messageId,
          latencyMs,
          toolsUsed: cached.toolsUsed,
          cached: true,
          fallback: false,
        },
        usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
        hallucinationsBlocked: 0,
      };
    }
  }

  let fallbackUsed = false;
  let rawReply = '';
  let toolsUsed = [];
  let candidateProductsMap = new Map();
  let sourcesMap = new Map();
  let actions = [];
  let inputTokens = 0;
  let outputTokens = 0;

  const hasApiKey = Boolean(String(process.env.GEMINI_API_KEY || '').trim());

  if (hasApiKey) {
    const turnDeadline = Date.now() + TURN_TIMEOUT_MS;
    const turnController = new AbortController();
    const turnTimer = setTimeout(() => turnController.abort(), TURN_TIMEOUT_MS);

    const assertWithinTurnBudget = () => {
      if (Date.now() >= turnDeadline || turnController.signal.aborted) {
        const timeoutErr = new Error(`Gemini turn timed out after ${TURN_TIMEOUT_MS}ms`);
        timeoutErr.code = 'ETIMEDOUT';
        throw timeoutErr;
      }
    };

    try {
      const contents = [
        ...history.map((m) => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: cleanMessage }] },
      ];

      for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
        assertWithinTurnBudget();
        const res = await generateChatResponse({
          contents,
          systemInstruction: SYSTEM_PROMPT,
          toolDeclarations: TOOL_DECLARATIONS,
          deadlineMs: turnDeadline,
          signal: turnController.signal,
        });

        inputTokens += res.usage.inputTokens;
        outputTokens += res.usage.outputTokens;

        if (!res.functionCalls || res.functionCalls.length === 0) {
          rawReply = res.text;
          break;
        }

        const modelContent = res.candidateContent || {
          role: 'model',
          parts: res.functionCalls.map((fc) => ({ functionCall: fc })),
        };
        contents.push(modelContent);

        const functionResponseParts = [];
        for (const fc of res.functionCalls) {
          assertWithinTurnBudget();
          toolsUsed.push(fc.name);
          const toolOut = await executeTool(fc.name, fc.args || {}, { user });

          for (const p of toolOut.trackedProducts || []) {
            candidateProductsMap.set(Number(p.id), p);
          }
          for (const s of toolOut.trackedSources || []) {
            sourcesMap.set(`${s.type}:${s.id}`, s);
          }
          if (toolOut.emittedAction) {
            actions.push(toolOut.emittedAction);
          }

          functionResponseParts.push({
            functionResponse: {
              ...(fc.id ? { id: fc.id } : {}),
              name: fc.name,
              response: toolOut.result,
            },
          });
        }

        contents.push({
          role: 'user',
          parts: functionResponseParts,
        });
      }

      if (!rawReply) {
        assertWithinTurnBudget();
        const finalRes = await generateChatResponse({
          contents,
          systemInstruction: SYSTEM_PROMPT,
          toolDeclarations: [],
          deadlineMs: turnDeadline,
          signal: turnController.signal,
        });
        inputTokens += finalRes.usage.inputTokens;
        outputTokens += finalRes.usage.outputTokens;
        rawReply = finalRes.text;
      }
    } catch (err) {
      console.warn('[Agent] Gemini failed, switching to deterministic fallback:', err?.message || err);
      fallbackUsed = true;
    } finally {
      clearTimeout(turnTimer);
    }
  } else {
    fallbackUsed = true;
  }

  if (fallbackUsed || !rawReply) {
    fallbackUsed = true;
    const fb = await runDeterministicFallback({ message: cleanMessage, user });
    rawReply = fb.reply;
    toolsUsed = fb.toolsUsed;
    candidateProductsMap = fb.candidateProductsMap;
    sourcesMap = fb.sourcesMap;
    actions = fb.actions;
  }

  const processed = await postProcessReply(rawReply, candidateProductsMap, sourcesMap);
  await appendSessionMessages(cleanSessionId, user?.id || null, cleanMessage, processed.reply);

  if (
    isFirstTurn &&
    !fallbackUsed &&
    !toolsUsed.includes('get_order_status') &&
    !toolsUsed.includes('add_to_cart')
  ) {
    setCachedResponse(cleanMessage, {
      reply: processed.reply,
      products: processed.products,
      sources: processed.sources,
      actions,
      toolsUsed,
    });
  }

  const latencyMs = Math.round(performance.now() - startedAt);
  return {
    success: true,
    reply: processed.reply,
    products: processed.products,
    sources: processed.sources,
    actions,
    meta: {
      messageId,
      latencyMs,
      toolsUsed,
      cached: false,
      fallback: fallbackUsed,
    },
    usage: {
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
    },
    hallucinationsBlocked: processed.hallucinationsBlocked,
  };
}

