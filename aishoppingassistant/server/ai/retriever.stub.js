import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_PRODUCTS } from '../../src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const POLICIES_PATH = path.join(__dirname, 'knowledge', 'policies.md');

function buildSnippet(text, maxLen = 120) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 3).trimEnd()}...`;
}

function tokenize(query) {
  return String(query || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Stub product search over INITIAL_PRODUCTS with metadata filtering and keyword scoring.
 */
export async function searchProducts({ query = '', filters = {}, k = 5 } = {}) {
  const limit = Math.max(1, Number(k) || 5);
  const { category, minPrice, maxPrice, minRating, inStockOnly } = filters || {};

  const filtered = INITIAL_PRODUCTS.filter((p) => {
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

  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return filtered
      .slice()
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
        snippet: buildSnippet(p.description, 120),
      }));
  }

  const scored = filtered
    .map((p) => {
      const haystack = [
        p.name,
        p.category,
        p.description,
        ...(p.features || []),
        ...Object.values(p.specs || {}),
      ]
        .join(' ')
        .toLowerCase();

      let hits = 0;
      for (const tok of tokens) {
        if (haystack.includes(tok)) hits += 1;
      }
      const score = Number((hits / tokens.length).toFixed(4));
      return {
        id: Number(p.id),
        name: p.name,
        category: p.category,
        price: p.price,
        rating: p.rating,
        image: p.image,
        inStock: Boolean(p.inStock),
        score,
        snippet: buildSnippet(p.description, 120),
      };
    })
    .filter((item) => item.score > 0);

  scored.sort((a, b) => b.score - a.score || Number(b.rating || 0) - Number(a.rating || 0));
  return scored.slice(0, limit);
}

/**
 * Stub knowledge search over policies.md and product reviews.
 */
export async function searchKnowledge(query = '', k = 3) {
  const limit = Math.max(1, Number(k) || 3);
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const chunks = [];
  if (fs.existsSync(POLICIES_PATH)) {
    const raw = fs.readFileSync(POLICIES_PATH, 'utf8');
    const sections = raw.split(/\n(?=##\s)/).filter((s) => s.trim());
    sections.forEach((sec, idx) => {
      chunks.push({
        id: `policy-${idx + 1}`,
        type: 'policy',
        source: 'policies.md',
        text: sec.trim(),
      });
    });
  }

  for (const p of INITIAL_PRODUCTS) {
    for (const r of p.reviews || []) {
      chunks.push({
        id: `review-${p.id}-${r.id}`,
        type: 'review',
        source: `product:${p.id}`,
        text: `${p.name}: ${r.comment}`,
      });
    }
  }

  const scored = chunks
    .map((c) => {
      const lower = c.text.toLowerCase();
      let hits = 0;
      for (const tok of tokens) {
        if (lower.includes(tok)) hits += 1;
      }
      return {
        ...c,
        score: Number((hits / tokens.length).toFixed(4)),
      };
    })
    .filter((c) => c.score > 0);

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

/**
 * Stub single-product lookup by numeric id.
 */
export async function getProductById(id) {
  const numId = Number(id);
  if (!Number.isFinite(numId)) return null;
  return INITIAL_PRODUCTS.find((p) => Number(p.id) === numId) || null;
}

