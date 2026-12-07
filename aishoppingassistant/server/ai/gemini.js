import { GoogleGenAI } from '@google/genai';

const REQUEST_TIMEOUT_MS = 12_000;
const RATE_WINDOW_MS = 60_000;

let cachedClient = null;
let cachedApiKey = null;

// Sliding-window client-side RPM throttle
const requestTimestamps = [];
let throttleQueue = Promise.resolve();

function getMaxRpm() {
  const raw = Number(process.env.GEMINI_MAX_RPM);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 8;
}

export function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured');
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: REQUEST_TIMEOUT_MS },
    });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function acquireRateLimitSlot() {
  const run = async () => {
    const maxRpm = getMaxRpm();
    while (true) {
      const now = Date.now();
      while (requestTimestamps.length > 0 && now - requestTimestamps[0] >= RATE_WINDOW_MS) {
        requestTimestamps.shift();
      }
      if (requestTimestamps.length < maxRpm) {
        requestTimestamps.push(now);
        return;
      }
      const waitMs = Math.max(50, RATE_WINDOW_MS - (now - requestTimestamps[0]) + 50);
      await sleep(waitMs);
    }
  };

  const pending = throttleQueue.then(run, run);
  throttleQueue = pending.catch(() => {});
  return pending;
}

function getErrorStatus(err) {
  return Number(err?.status ?? err?.code ?? err?.response?.status ?? 0) || null;
}

function isRateLimitError(err) {
  const status = getErrorStatus(err);
  if (status === 429) return true;
  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('429') || msg.includes('resource_exhausted') || msg.includes('quota');
}

function isServiceUnavailableError(err) {
  const status = getErrorStatus(err);
  if (status === 503) return true;
  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('503') || msg.includes('unavailable') || msg.includes('overloaded');
}

async function callWithTimeout(client, params) {
  await acquireRateLimitSlot();

  const controller = new AbortController();
  let timerId = null;

  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      controller.abort();
      const timeoutErr = new Error(`Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms`);
      timeoutErr.code = 'ETIMEDOUT';
      reject(timeoutErr);
    }, REQUEST_TIMEOUT_MS);
  });

  try {
    const apiPromise = client.models.generateContent({
      ...params,
      config: {
        ...params.config,
        abortSignal: controller.signal,
      },
    });
    return await Promise.race([apiPromise, timeoutPromise]);
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

async function callModelWithSingleRetry(client, model, payload) {
  try {
    return await callWithTimeout(client, { model, ...payload });
  } catch (err) {
    if (isRateLimitError(err) || isServiceUnavailableError(err)) {
      await sleep(isRateLimitError(err) ? 1200 : 700);
      return await callWithTimeout(client, { model, ...payload });
    }
    throw err;
  }
}

function extractText(response) {
  const parts = response?.candidates?.[0]?.content?.parts || [];
  if (parts.length > 0) {
    return parts
      .filter((p) => typeof p?.text === 'string' && !p.thought)
      .map((p) => p.text)
      .join('');
  }
  return typeof response?.text === 'string' ? response.text : '';
}

/**
 * Call Gemini with function calling, 12s timeout, RPM throttle, single retry on 429/503,
 * and automatic fallback from GEMINI_CHAT_MODEL to GEMINI_FALLBACK_MODEL on 429.
 */
export async function generateChatResponse({
  contents,
  systemInstruction,
  toolDeclarations = [],
  temperature = 0.3,
}) {
  const client = getGeminiClient();
  const primaryModel = (process.env.GEMINI_CHAT_MODEL || 'gemini-3.6-flash').trim();
  const fallbackModel = (process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite').trim();

  const payload = {
    contents,
    config: {
      systemInstruction,
      temperature,
      ...(toolDeclarations.length > 0
        ? { tools: [{ functionDeclarations: toolDeclarations }] }
        : {}),
    },
  };

  let response;
  let modelUsed = primaryModel;

  try {
    response = await callModelWithSingleRetry(client, primaryModel, payload);
  } catch (err) {
    if (isRateLimitError(err) && fallbackModel && fallbackModel !== primaryModel) {
      modelUsed = fallbackModel;
      response = await callModelWithSingleRetry(client, fallbackModel, payload);
    } else {
      throw err;
    }
  }

  const usage = response?.usageMetadata || {};
  return {
    model: modelUsed,
    text: extractText(response),
    functionCalls: Array.isArray(response?.functionCalls) ? response.functionCalls : [],
    candidateContent: response?.candidates?.[0]?.content || null,
    usage: {
      inputTokens: Number(usage.promptTokenCount || 0),
      outputTokens: Number(usage.candidatesTokenCount || 0),
      totalTokens: Number(usage.totalTokenCount || 0),
    },
  };
}

