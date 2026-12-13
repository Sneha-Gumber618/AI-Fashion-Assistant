import { GoogleGenAI } from '@google/genai';

export const REQUEST_TIMEOUT_MS = 25_000;
const RATE_WINDOW_MS = 60_000;
const DEFAULT_THINKING_BUDGET = 128;

let cachedClient = null;
let cachedApiKey = null;

// Sliding-window client-side RPM throttle (counts only successful API calls)
const requestTimestamps = [];
let inFlightCount = 0;
let throttleQueue = Promise.resolve();

function getMaxRpm() {
  const raw = Number(process.env.GEMINI_MAX_RPM);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 8;
}

function pruneExpiredTimestamps(now = Date.now()) {
  while (requestTimestamps.length > 0 && now - requestTimestamps[0] >= RATE_WINDOW_MS) {
    requestTimestamps.shift();
  }
}

function getThinkingBudget() {
  const raw = process.env.GEMINI_THINKING_BUDGET;
  if (raw !== undefined && raw !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed);
    }
  }
  return DEFAULT_THINKING_BUDGET;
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

function sleep(ms, signal) {
  if (!signal) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  if (signal.aborted) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function createTimeoutError(message = `Gemini turn timed out after ${REQUEST_TIMEOUT_MS}ms`) {
  const timeoutErr = new Error(message);
  timeoutErr.code = 'ETIMEDOUT';
  return timeoutErr;
}

export async function waitForRpmSlots(requiredSlots = 1, signal = null) {
  const run = async () => {
    const maxRpm = getMaxRpm();
    const needed = Math.max(1, Math.min(maxRpm, Math.floor(Number(requiredSlots) || 1)));
    while (true) {
      if (signal?.aborted) {
        throw createTimeoutError();
      }
      const now = Date.now();
      pruneExpiredTimestamps(now);
      const free = maxRpm - (requestTimestamps.length + inFlightCount);
      if (free >= needed) {
        return;
      }
      const slotsToFree = needed - free;
      let waitMs = 150;
      if (requestTimestamps.length >= slotsToFree) {
        const targetTimestamp = requestTimestamps[slotsToFree - 1];
        waitMs = Math.max(50, RATE_WINDOW_MS - (now - targetTimestamp) + 50);
      }
      await sleep(waitMs, signal);
    }
  };

  const pending = throttleQueue.then(run, run);
  throttleQueue = pending.catch(() => {});
  return pending;
}

async function acquireRateLimitSlot(deadlineMs, signal) {
  const run = async () => {
    const maxRpm = getMaxRpm();
    while (true) {
      if (signal?.aborted) {
        throw createTimeoutError();
      }
      const now = Date.now();
      pruneExpiredTimestamps(now);
      if (requestTimestamps.length + inFlightCount < maxRpm) {
        inFlightCount += 1;
        return;
      }
      const waitMs =
        requestTimestamps.length > 0
          ? Math.max(50, RATE_WINDOW_MS - (now - requestTimestamps[0]) + 50)
          : 150;
      if (deadlineMs && now + waitMs >= deadlineMs) {
        throw createTimeoutError(
          `Gemini turn timeout (${REQUEST_TIMEOUT_MS}ms) exceeded while waiting ${waitMs}ms for RPM slot`
        );
      }
      await sleep(waitMs, signal);
    }
  };

  const pending = throttleQueue.then(run, run);
  throttleQueue = pending.catch(() => {});
  return pending;
}

function releaseRateLimitSlot(succeeded) {
  inFlightCount = Math.max(0, inFlightCount - 1);
  if (succeeded) {
    requestTimestamps.push(Date.now());
  }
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

async function callWithTimeout(client, params, deadlineMs, signal) {
  await acquireRateLimitSlot(deadlineMs, signal);

  const remainingMs = deadlineMs
    ? Math.min(REQUEST_TIMEOUT_MS, deadlineMs - Date.now())
    : REQUEST_TIMEOUT_MS;
  if (remainingMs <= 0 || signal?.aborted) {
    throw createTimeoutError();
  }

  const controller = new AbortController();
  let timerId = null;
  let onParentAbort = null;

  const timeoutPromise = new Promise((_, reject) => {
    const abortWithTimeout = () => {
      controller.abort();
      reject(createTimeoutError());
    };
    timerId = setTimeout(abortWithTimeout, remainingMs);
    if (signal) {
      onParentAbort = abortWithTimeout;
      signal.addEventListener('abort', onParentAbort, { once: true });
    }
  });

  const apiPromise = client.models.generateContent({
    ...params,
    config: {
      ...params.config,
      abortSignal: controller.signal,
    },
  });
  apiPromise.catch(() => {});

  let succeeded = false;
  try {
    const result = await Promise.race([apiPromise, timeoutPromise]);
    succeeded = true;
    return result;
  } finally {
    releaseRateLimitSlot(succeeded);
    if (timerId) clearTimeout(timerId);
    if (signal && onParentAbort) {
      signal.removeEventListener('abort', onParentAbort);
    }
  }
}

async function callModelWithSingleRetry(client, model, payload, deadlineMs, signal) {
  try {
    return await callWithTimeout(client, { model, ...payload }, deadlineMs, signal);
  } catch (err) {
    if (isRateLimitError(err) || isServiceUnavailableError(err)) {
      const retryDelayMs = isRateLimitError(err) ? 1200 : 700;
      const remainingMs = deadlineMs ? deadlineMs - Date.now() : REQUEST_TIMEOUT_MS;
      if (signal?.aborted || remainingMs <= retryDelayMs + 500) {
        throw err;
      }
      await sleep(retryDelayMs, signal);
      return await callWithTimeout(client, { model, ...payload }, deadlineMs, signal);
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
 * Call Gemini with function calling, a turn-level 12s deadline, RPM throttle,
 * low thinking budget, single retry on 429/503, and fallback model on 429.
 */
export async function generateChatResponse({
  contents,
  systemInstruction,
  toolDeclarations = [],
  temperature = 0.3,
  deadlineMs,
  signal,
}) {
  const client = getGeminiClient();
  const primaryModel = (process.env.GEMINI_CHAT_MODEL || 'gemini-3.6-flash').trim();
  const fallbackModel = (process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite').trim();
  const effectiveDeadlineMs = deadlineMs || Date.now() + REQUEST_TIMEOUT_MS;

  const payload = {
    contents,
    config: {
      systemInstruction,
      temperature,
      thinkingConfig: { thinkingBudget: getThinkingBudget() },
      ...(toolDeclarations.length > 0
        ? { tools: [{ functionDeclarations: toolDeclarations }] }
        : {}),
    },
  };

  let response;
  let modelUsed = primaryModel;

  try {
    response = await callModelWithSingleRetry(
      client,
      primaryModel,
      payload,
      effectiveDeadlineMs,
      signal
    );
  } catch (err) {
    const hasFallbackBudget = !signal?.aborted && effectiveDeadlineMs - Date.now() > 500;
    if (isRateLimitError(err) && fallbackModel && fallbackModel !== primaryModel && hasFallbackBudget) {
      modelUsed = fallbackModel;
      response = await callModelWithSingleRetry(
        client,
        fallbackModel,
        payload,
        effectiveDeadlineMs,
        signal
      );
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

