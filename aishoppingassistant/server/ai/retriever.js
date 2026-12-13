import { INITIAL_PRODUCTS } from '../../src/data/products.js';
import { buildAllChunks, chunkProduct } from './chunker.js';
import { embedTexts } from './embeddings.js';
import { isDbConnected, loadStoredChunks, replaceProductChunks } from '../models/KnowledgeChunk.js';

const MAX_LRU_SIZE = 100;
const SEMANTIC_WEIGHT = 0.7;
const KEYWORD_WEIGHT = 0.3;
const MIN_SCORE_THRESHOLD = 0.3;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'me', 'my', 'we', 'you', 'your', 'it', 'this', 'that', 'these', 'those',
  'want', 'need', 'looking', 'show', 'find', 'get', 'give', 'something', 'anything',
  'under', 'below', 'above', 'over', 'less', 'more', 'than', 'between', 'rs', 'inr', 'rupees'
]);

const queryEmbeddingCache = new Map();
let cachedChunks = null;
let cachedCatalog = null;

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function buildSnippet(text, maxLen = 120) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 3).trimEnd()}...`;
}

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (!denom) return 0;
  return Math.max(0, Math.min(1, dot / denom));
}

function matchesWord(targetWords, token) {
  if (targetWords.has(token)) return true;
  if (token.endsWith('s') && token.length > 3 && targetWords.has(token.slice(0, -1))) return true;
  if (targetWords.has(`${token}s`)) return true;
  if (token.endsWith('ing') && token.length > 5 && targetWords.has(token.slice(0, -3))) return true;
  return false;
}

function computeKeywordScore(queryTokens, queryLower, targetText, titleText = '') {
  if (queryTokens.length === 0) return 0;
  const targetLower = String(targetText || '').toLowerCase();
  const targetWords = new Set(
    targetLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
  );
  const titleLower = String(titleText || '').toLowerCase();
  const titleWords = new Set(
    titleLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
  );

  let matched = 0;
  let titleHits = 0;
  for (const token of queryTokens) {
    if (matchesWord(targetWords, token)) {
      matched += 1;
      if (titleLower && matchesWord(titleWords, token)) {
        titleHits += 1;
      }
    }
  }

  const coverage = matched / queryTokens.length;
  if (coverage === 0) return 0;
  const titleBoost = titleLower ? (titleHits / queryTokens.length) * 0.15 : 0;
  const exactPhraseBoost = queryLower && targetLower.includes(queryLower) ? 0.15 : 0;
  return Math.min(1, coverage * 0.85 + titleBoost + exactPhraseBoost);
}

async function getQueryEmbedding(query) {
  const key = String(query || '').trim().toLowerCase();
  if (!key) return null;

  if (queryEmbeddingCache.has(key)) {
    const cached = queryEmbeddingCache.get(key);
    queryEmbeddingCache.delete(key);
    queryEmbeddingCache.set(key, cached);
    return cached;
  }

  try {
    const [vector] = await embedTexts([query], 'RETRIEVAL_QUERY');
    if (!Array.isArray(vector) || vector.length === 0) {
      return null;
    }
    if (queryEmbeddingCache.size >= MAX_LRU_SIZE) {
      const lruKey = queryEmbeddingCache.keys().next().value;
      queryEmbeddingCache.delete(lruKey);
    }
    queryEmbeddingCache.set(key, vector);
    return vector;
  } catch {
    return null;
  }
}

async function ensureChunksLoaded(catalog) {
  if (cachedChunks) return cachedChunks;
  const baselineChunks = buildAllChunks(catalog).map((c) => ({
    chunkId: c.id,
    type: c.type,
    ...(c.productId !== undefined ? { productId: c.productId } : {}),
    source: c.source || '',
    text: c.text,
    embedding: [],
    contentHash: c.contentHash
  }));

  try {
    const stored = await loadStoredChunks();
    if (Array.isArray(stored) && stored.length > 0) {
      const storedById = new Map();
      for (const s of stored) {
        const key = s.chunkId || s.id;
        if (key) storedById.set(key, s);
      }
      cachedChunks = baselineChunks.map((base) => {
        const match = storedById.get(base.chunkId);
        return match && match.contentHash === base.contentHash ? match : base;
      });
      return cachedChunks;
    }
  } catch {
    // Fall through to un-embedded in-memory chunks
  }
  cachedChunks = baselineChunks;
  return cachedChunks;
}

function applyMetadataFilters(products, filters = {}) {
  const { category, minPrice, maxPrice, minRating, inStockOnly } = filters || {};

  return products.filter((p) => {
    if (category && String(category).toLowerCase() !== 'all') {
      if (String(p.category || '').toLowerCase() !== String(category).toLowerCase()) {
        return false;
      }
    }
    if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
      const minP = Number(minPrice);
      if (Number.isFinite(minP) && Number(p.price) < minP) return false;
    }
    if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
      const maxP = Number(maxPrice);
      if (Number.isFinite(maxP) && Number(p.price) > maxP) return false;
    }
    if (minRating !== undefined && minRating !== null && minRating !== '') {
      const minR = Number(minRating);
      if (Number.isFinite(minR) && Number(p.rating) < minR) return false;
    }
    if (inStockOnly && !p.inStock) {
      return false;
    }
    return true;
  });
}

function formatProductSearchText(product) {
  const features = Array.isArray(product.features) ? product.features.join(' ') : '';
  const specs = product.specs ? Object.entries(product.specs).map(([k, v]) => `${k} ${v}`).join(' ') : '';
  const reviews = Array.isArray(product.reviews) ? product.reviews.map((r) => r.comment || '').join(' ') : '';
  return `${product.name} ${product.category} ${product.description || ''} ${features} ${specs} ${reviews}`;
}

/**
 * Load catalog from MongoDB when connected, or INITIAL_PRODUCTS when offline.
 * Never throws.
 */
async function loadCatalog() {
  try {
    if (await isDbConnected()) {
      try {
        const mod = await import('../models/Product.js');
        const Product = mod.default || mod.Product;
        if (Product) {
          const docs = await Product.find({}).lean();
          if (Array.isArray(docs) && docs.length > 0) {
            cachedCatalog = docs;
            return docs;
          }
        }
      } catch {
        // Fallback to INITIAL_PRODUCTS
      }
    }
  } catch {
    // Fallback to INITIAL_PRODUCTS
  }
  cachedCatalog = INITIAL_PRODUCTS;
  return INITIAL_PRODUCTS;
}

/**
 * Look up a single product by numeric id. Never throws.
 */
async function getProductById(id) {
  try {
    const numId = Number(id);
    if (!Number.isFinite(numId)) return null;
    const catalog = cachedCatalog || (await loadCatalog());
    return catalog.find((p) => Number(p.id) === numId) || null;
  } catch {
    return null;
  }
}

/**
 * Re-chunk and re-embed a single product after create, update, or delete. Never throws.
 */
async function reindexProduct(id) {
  try {
    const numId = Number(id);
    if (!Number.isFinite(numId)) return { updated: false, count: 0 };

    const catalog = await loadCatalog();
    const product = catalog.find((p) => Number(p.id) === numId);
    const rawChunks = product ? chunkProduct(product) : [];

    let embeddedChunks = rawChunks.map((c) => ({
      chunkId: c.id,
      type: c.type,
      productId: numId,
      source: c.source || '',
      text: c.text,
      embedding: [],
      contentHash: c.contentHash
    }));

    if (rawChunks.length > 0) {
      try {
        const vectors = await embedTexts(
          rawChunks.map((c) => c.text),
          'RETRIEVAL_DOCUMENT'
        );
        embeddedChunks = embeddedChunks.map((c, idx) => ({
          ...c,
          embedding: vectors[idx] || []
        }));
      } catch {
        // Keep keyword-searchable chunks even if embedding API fails
      }
    }

    await replaceProductChunks(numId, embeddedChunks);

    if (cachedChunks) {
      cachedChunks = [
        ...cachedChunks.filter((c) => Number(c.productId) !== numId),
        ...embeddedChunks
      ];
    }

    return { updated: true, count: embeddedChunks.length };
  } catch {
    return { updated: false, count: 0 };
  }
}

/**
 * Hybrid semantic + keyword product search with metadata filtering first.
 * Never throws.
 */
async function searchProducts({ query = '', filters = {}, k = 5, minScore = MIN_SCORE_THRESHOLD } = {}) {
  try {
    const limit = Math.max(1, Number(k) || 5);
    const catalog = await loadCatalog();
    const filtered = applyMetadataFilters(catalog, filters);
    if (filtered.length === 0) return [];

    const trimmedQuery = String(query || '').trim();
    if (!trimmedQuery) {
      return [...filtered]
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, limit)
        .map((p) => ({
          id: Number(p.id),
          name: p.name,
          category: p.category,
          price: p.price,
          rating: p.rating,
          image: p.image,
          inStock: Boolean(p.inStock),
          score: 1,
          snippet: buildSnippet(p.description, 120)
        }));
    }

    const chunks = await ensureChunksLoaded(catalog);
    const chunksByProduct = new Map();
    for (const chunk of chunks) {
      if (chunk.productId === undefined || chunk.productId === null) continue;
      const pid = Number(chunk.productId);
      if (!chunksByProduct.has(pid)) chunksByProduct.set(pid, []);
      chunksByProduct.get(pid).push(chunk);
    }

    const queryTokens = tokenize(trimmedQuery);
    const queryLower = trimmedQuery.toLowerCase();
    const hasAnyProductEmbeddings = filtered.some((p) =>
      (chunksByProduct.get(Number(p.id)) || []).some(
        (c) => Array.isArray(c.embedding) && c.embedding.length > 0
      )
    );
    const queryVector = hasAnyProductEmbeddings ? await getQueryEmbedding(trimmedQuery) : null;

    const scored = filtered.map((p) => {
      const pid = Number(p.id);
      const productChunks = chunksByProduct.get(pid) || [];
      const searchableText = formatProductSearchText(p);
      const keywordScore = computeKeywordScore(queryTokens, queryLower, searchableText, p.name);

      let semanticScore = 0;
      let hasSemantic = false;

      if (queryVector) {
        for (const chunk of productChunks) {
          if (Array.isArray(chunk.embedding) && chunk.embedding.length === queryVector.length) {
            hasSemantic = true;
            const sim = cosineSimilarity(queryVector, chunk.embedding);
            const weightedSim = chunk.type === 'review' ? sim * 0.92 : sim;
            if (weightedSim > semanticScore) {
              semanticScore = weightedSim;
            }
          }
        }
      }

      const finalScore = hasSemantic
        ? SEMANTIC_WEIGHT * semanticScore + KEYWORD_WEIGHT * keywordScore
        : keywordScore;

      return {
        id: pid,
        name: p.name,
        category: p.category,
        price: p.price,
        rating: p.rating,
        image: p.image,
        inStock: Boolean(p.inStock),
        score: Number(finalScore.toFixed(4)),
        snippet: buildSnippet(p.description, 120)
      };
    });

    const threshold = Number.isFinite(Number(minScore)) ? Number(minScore) : MIN_SCORE_THRESHOLD;
    const relevant = scored.filter((item) => item.score >= threshold);
    relevant.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return Number(b.rating || 0) - Number(a.rating || 0);
    });

    return relevant.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Search non-product knowledge chunks (policies, reviews, faqs).
 * Never throws.
 */
async function searchKnowledge(query = '', k = 3) {
  try {
    const limit = Math.max(1, Number(k) || 3);
    const trimmedQuery = String(query || '').trim();
    if (!trimmedQuery) return [];

    const catalog = await loadCatalog();
    const chunks = await ensureChunksLoaded(catalog);
    const knowledgeChunks = chunks.filter(
      (c) => c.type === 'policy' || c.type === 'review' || c.type === 'faq'
    );
    if (knowledgeChunks.length === 0) return [];

    const queryTokens = tokenize(trimmedQuery);
    const queryLower = trimmedQuery.toLowerCase();
    const hasAnyKnowledgeEmbeddings = knowledgeChunks.some(
      (c) => Array.isArray(c.embedding) && c.embedding.length > 0
    );
    const queryVector = hasAnyKnowledgeEmbeddings ? await getQueryEmbedding(trimmedQuery) : null;

    const scored = knowledgeChunks.map((chunk) => {
      const keywordScore = computeKeywordScore(queryTokens, queryLower, chunk.text, chunk.source);
      const hasSemantic = Boolean(
        queryVector &&
        Array.isArray(chunk.embedding) &&
        chunk.embedding.length === queryVector.length
      );
      const semanticScore = hasSemantic ? cosineSimilarity(queryVector, chunk.embedding) : 0;
      const finalScore = hasSemantic
        ? SEMANTIC_WEIGHT * semanticScore + KEYWORD_WEIGHT * keywordScore
        : keywordScore;

      return {
        id: chunk.chunkId || chunk.id,
        type: chunk.type,
        source: chunk.source || (chunk.productId ? `product:${chunk.productId}` : 'policies.md'),
        text: chunk.text,
        score: Number(finalScore.toFixed(4))
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  } catch {
    return [];
  }
}

export { searchProducts, searchKnowledge, getProductById, reindexProduct, loadCatalog };
