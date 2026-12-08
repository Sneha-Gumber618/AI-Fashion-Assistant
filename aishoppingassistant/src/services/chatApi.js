import { api } from './api';
import { INITIAL_PRODUCTS } from '../data/products';

const SESSION_STORAGE_KEY = 'shopai_chat_session';

const isMockMode = () =>
  String(import.meta.env.VITE_CHAT_MOCK || '').toLowerCase() === 'true';

function generateSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the persisted chat session ID from localStorage, creating one if absent.
 */
export function getChatSessionId() {
  try {
    let sessionId = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!sessionId) {
      sessionId = generateSessionId();
      localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }
    return sessionId;
  } catch {
    return generateSessionId();
  }
}

/**
 * Rotates the persisted chat session ID in localStorage.
 */
export function resetChatSessionId() {
  const newId = generateSessionId();
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, newId);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return newId;
}

function buildMockReply(message) {
  const q = (message || '').toLowerCase();
  const matched = INITIAL_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  );
  const picks = (matched.length >= 2 ? matched : INITIAL_PRODUCTS).slice(0, 2);

  const products = picks.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    image: p.image,
  }));

  const shouldAddToCart = /\b(add|bag|cart)\b/i.test(message || '');
  const actions =
    shouldAddToCart && products[0]
      ? [{ type: 'add_to_cart', productId: products[0].id, qty: 1 }]
      : [];

  return {
    success: true,
    reply: shouldAddToCart
      ? `I've picked two Atelier matches for "${message}" and added ${products[0].name} to your bag.`
      : `Here are 2 curated Atelier picks tailored to "${message}":`,
    products,
    sources: [
      { type: 'reviews', id: 'mock_reviews', label: 'from reviews' },
      { type: 'policy', id: 'mock_policy', label: 'store policy' },
    ],
    actions,
    meta: {
      messageId: `mock_msg_${Date.now()}`,
      latencyMs: 140,
      toolsUsed: ['mock_catalog'],
      cached: false,
      fallback: false,
    },
  };
}

/**
 * Sends a user chat message to POST /api/chat (or returns a mock response when VITE_CHAT_MOCK=true).
 */
export async function sendChatMessage(message, sessionId = getChatSessionId()) {
  if (isMockMode()) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return buildMockReply(message);
  }

  const response = await api.post(
    '/chat',
    { sessionId, message },
    { timeout: 30000 }
  );
  return response.data;
}

/**
 * Submits thumbs up (+1) or thumbs down (-1) feedback for an AI reply.
 */
export async function sendFeedback({ messageId, rating }) {
  if (isMockMode()) {
    return { success: true, mock: true };
  }
  const response = await api.post('/chat/feedback', { messageId, rating });
  return response.data;
}

/**
 * Clears the current server chat session and rotates the local sessionId.
 */
export async function clearSession(sessionId = getChatSessionId()) {
  try {
    if (!isMockMode() && sessionId) {
      await api.delete(`/chat/session/${encodeURIComponent(sessionId)}`);
    }
  } finally {
    resetChatSessionId();
  }
  return { success: true };
}

/**
 * Fetches admin AI chat metrics from GET /api/chat/metrics.
 */
export async function fetchChatMetricsAPI() {
  if (isMockMode()) {
    return {
      totalChats: 42,
      avgLatencyMs: 680,
      p95LatencyMs: 1420,
      avgToolCalls: 1.4,
      cacheHitRate: 0.28,
      fallbackRate: 0.05,
      thumbsUpRate: 0.88,
      topQueries: [
        { query: 'Sunscreen with zero white cast', count: 12 },
        { query: 'Headphones with ANC under 3000', count: 9 },
        { query: 'Tactile mechanical keyboard', count: 7 },
      ],
    };
  }
  const response = await api.get('/chat/metrics');
  return response.data;
}
