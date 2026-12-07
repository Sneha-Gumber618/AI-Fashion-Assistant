const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_SIZE = 200;

export function normalizeCacheKey(message) {
  return String(message || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export class LRUCache {
  constructor({ maxSize = DEFAULT_MAX_SIZE, ttlMs = DEFAULT_TTL_MS } = {}) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
    this.store = new Map();
  }

  get(key) {
    if (!key || !this.store.has(key)) return null;
    const entry = this.store.get(key);
    if (Date.now() - entry.createdAt >= this.ttlMs) {
      this.store.delete(key);
      return null;
    }
    // Refresh recency
    this.store.delete(key);
    this.store.set(key, entry);
    return structuredClone(entry.value);
  }

  set(key, value) {
    if (!key) return;
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxSize) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      value: structuredClone(value),
      createdAt: Date.now(),
    });
  }

  delete(key) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }

  get size() {
    return this.store.size;
  }
}

const queryCache = new LRUCache();

export function getCachedResponse(message) {
  const key = normalizeCacheKey(message);
  return queryCache.get(key);
}

export function setCachedResponse(message, payload) {
  const key = normalizeCacheKey(message);
  queryCache.set(key, payload);
}

export function clearAgentCache() {
  queryCache.clear();
}

