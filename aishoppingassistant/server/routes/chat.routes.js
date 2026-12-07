import express from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import ChatLog from '../models/ChatLog.js';
import { runAgent, deleteSessionHistory } from '../ai/agent.js';
import { verifyToken, requireAdmin } from '../middleware/auth.middleware.js';
import { isDatabaseConnected } from '../config/database.js';

const router = express.Router();

const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;
const MAX_MESSAGE_LENGTH = 500;
const MAX_IN_MEMORY_LOGS = 2000;

// In-memory log store when MongoDB is offline
const fallbackLogs = [];

const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many chat requests. Please wait a minute and try again.',
  },
});

function extractOptionalUser(req) {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return null;
    }
  }
  return null;
}

async function saveChatLog(entry) {
  fallbackLogs.push(entry);
  if (fallbackLogs.length > MAX_IN_MEMORY_LOGS) {
    fallbackLogs.shift();
  }

  if (isDatabaseConnected()) {
    try {
      await ChatLog.create(entry);
    } catch (err) {
      console.warn('[ChatLog] Failed to persist log to MongoDB:', err?.message || err);
    }
  }
}

async function setChatFeedback(messageId, rating) {
  let updatedInMemory = false;
  const memItem = fallbackLogs.find((item) => item.messageId === messageId);
  if (memItem) {
    memItem.rating = rating;
    updatedInMemory = true;
  }

  if (isDatabaseConnected()) {
    try {
      const doc = await ChatLog.findOneAndUpdate(
        { messageId },
        { $set: { rating } },
        { new: true }
      );
      if (doc) return true;
    } catch (err) {
      console.warn('[ChatLog] Failed to update feedback in MongoDB:', err?.message || err);
    }
  }

  return updatedInMemory;
}

function computePercentile(sortedValues, percentile) {
  if (sortedValues.length === 0) return 0;
  const idx = Math.ceil((percentile / 100) * sortedValues.length) - 1;
  const boundedIdx = Math.max(0, Math.min(sortedValues.length - 1, idx));
  return sortedValues[boundedIdx];
}

function aggregateMetrics(logs) {
  const totalChats = logs.length;
  if (totalChats === 0) {
    return {
      totalChats: 0,
      avgLatencyMs: 0,
      p95LatencyMs: 0,
      avgToolCalls: 0,
      cacheHitRate: 0,
      fallbackRate: 0,
      thumbsUpRate: 0,
      topQueries: [],
    };
  }

  const latencies = logs.map((l) => Number(l.latencyMs || 0)).sort((a, b) => a - b);
  const totalLatency = latencies.reduce((sum, v) => sum + v, 0);
  const totalTools = logs.reduce((sum, l) => sum + (Array.isArray(l.toolsUsed) ? l.toolsUsed.length : 0), 0);
  const cacheHits = logs.filter((l) => Boolean(l.cached)).length;
  const fallbacks = logs.filter((l) => Boolean(l.fallback)).length;
  const rated = logs.filter((l) => l.rating === 1 || l.rating === -1);
  const thumbsUp = rated.filter((l) => l.rating === 1).length;

  const queryCounts = new Map();
  for (const log of logs) {
    const normalized = String(log.query || '').trim().toLowerCase();
    if (!normalized) continue;
    queryCounts.set(normalized, (queryCounts.get(normalized) || 0) + 1);
  }

  const topQueries = Array.from(queryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([query, count]) => ({ query, count }));

  return {
    totalChats,
    avgLatencyMs: Number((totalLatency / totalChats).toFixed(2)),
    p95LatencyMs: Number(computePercentile(latencies, 95).toFixed(2)),
    avgToolCalls: Number((totalTools / totalChats).toFixed(2)),
    cacheHitRate: Number((cacheHits / totalChats).toFixed(4)),
    fallbackRate: Number((fallbacks / totalChats).toFixed(4)),
    thumbsUpRate: rated.length > 0 ? Number((thumbsUp / rated.length).toFixed(4)) : 0,
    topQueries,
  };
}

// POST /api/chat
router.post('/', chatRateLimiter, async (req, res) => {
  const { sessionId, message } = req.body || {};

  if (typeof sessionId !== 'string' || !SESSION_ID_REGEX.test(sessionId.trim())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid sessionId. Use 1-100 alphanumeric, hyphen, or underscore characters.',
    });
  }

  if (typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Message must be a non-empty string.',
    });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Message exceeds the ${MAX_MESSAGE_LENGTH}-character limit.`,
    });
  }

  const cleanSessionId = sessionId.trim();
  const cleanMessage = message.trim();
  const user = extractOptionalUser(req);

  try {
    const result = await runAgent({
      sessionId: cleanSessionId,
      message: cleanMessage,
      user,
    });

    await saveChatLog({
      messageId: result.meta.messageId,
      sessionId: cleanSessionId,
      userId: user?.id ? String(user.id) : null,
      query: cleanMessage,
      toolsUsed: result.meta.toolsUsed,
      latencyMs: result.meta.latencyMs,
      inputTokens: result.usage?.inputTokens || 0,
      outputTokens: result.usage?.outputTokens || 0,
      cached: result.meta.cached,
      fallback: result.meta.fallback,
      hallucinationsBlocked: result.hallucinationsBlocked || 0,
      rating: null,
      createdAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      reply: result.reply,
      products: result.products,
      sources: result.sources,
      actions: result.actions,
      meta: result.meta,
    });
  } catch (err) {
    console.error('[Chat] Unexpected error:', err?.message || err);
    return res.status(200).json({
      success: true,
      reply:
        "I'm having a quick hiccup right now, but I'm still here to help! Try asking for a product category or budget in ₹.",
      products: [],
      sources: [],
      actions: [],
      meta: {
        messageId: `err-${Date.now()}`,
        latencyMs: 0,
        toolsUsed: [],
        cached: false,
        fallback: true,
      },
    });
  }
});

// POST /api/chat/feedback
router.post('/feedback', async (req, res) => {
  const { messageId, rating } = req.body || {};

  if (typeof messageId !== 'string' || messageId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'messageId is required.',
    });
  }

  if (rating !== 1 && rating !== -1) {
    return res.status(400).json({
      success: false,
      message: 'rating must be 1 or -1.',
    });
  }

  const found = await setChatFeedback(messageId.trim(), rating);
  if (!found) {
    return res.status(404).json({
      success: false,
      message: 'Chat message not found.',
    });
  }

  return res.status(200).json({
    success: true,
    messageId: messageId.trim(),
    rating,
  });
});

// DELETE /api/chat/session/:sessionId
router.delete('/session/:sessionId', async (req, res) => {
  const sessionId = String(req.params.sessionId || '').trim();
  if (!SESSION_ID_REGEX.test(sessionId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid sessionId.',
    });
  }

  await deleteSessionHistory(sessionId);
  return res.status(200).json({
    success: true,
    sessionId,
  });
});

// GET /api/chat/metrics (Admin only)
router.get('/metrics', verifyToken, requireAdmin, async (req, res) => {
  try {
    let logs = fallbackLogs;
    if (isDatabaseConnected()) {
      const dbLogs = await ChatLog.find({})
        .select('query toolsUsed latencyMs cached fallback rating')
        .lean();
      if (Array.isArray(dbLogs)) {
        logs = dbLogs;
      }
    }

    return res.status(200).json(aggregateMetrics(logs));
  } catch (err) {
    console.error('[Chat] Metrics aggregation error:', err?.message || err);
    return res.status(200).json(aggregateMetrics(fallbackLogs));
  }
});

export default router;

