import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_POLICIES_PATH = path.join(__dirname, 'knowledge', 'policies.md');

/**
 * Compute a deterministic SHA-256 hash for chunk deduplication / incremental indexing.
 */
export function hashContent(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Produce one product chunk and one chunk per review for a single catalog item.
 * @param {object} product
 * @returns {Array<{id: string, type: 'product'|'review', productId: number, source: string, text: string, contentHash: string}>}
 */
export function chunkProduct(product) {
  if (!product || product.id === undefined || product.id === null) {
    return [];
  }

  const productId = Number(product.id);
  const featuresText = Array.isArray(product.features) && product.features.length > 0
    ? product.features.join('; ')
    : '';
  const specsText = product.specs && typeof product.specs === 'object'
    ? Object.entries(product.specs).map(([k, v]) => `${k}: ${v}`).join('; ')
    : '';

  const parts = [
    `${product.name} (${product.category}) — ₹${product.price}`,
    product.description || '',
    featuresText ? `Features: ${featuresText}` : '',
    specsText ? `Specs: ${specsText}` : ''
  ].filter(Boolean);

  const productText = parts.join('. ');
  const chunks = [
    {
      id: `product:${productId}`,
      type: 'product',
      productId,
      source: product.name,
      text: productText,
      contentHash: hashContent(`product:${productId}:${productText}`)
    }
  ];

  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  for (let i = 0; i < reviews.length; i++) {
    const rev = reviews[i];
    if (!rev || !rev.comment) continue;
    const revId = rev.id ?? `${productId}_${i + 1}`;
    const reviewText = `Customer review for ${product.name} (${product.category}, ${rev.rating ?? 5}/5 by ${rev.user || 'Customer'}): ${rev.comment}`;
    chunks.push({
      id: `review:${productId}:${revId}`,
      type: 'review',
      productId,
      source: `${product.name} Review`,
      text: reviewText,
      contentHash: hashContent(`review:${productId}:${revId}:${reviewText}`)
    });
  }

  return chunks;
}

/**
 * Parse policies.md into one chunk per Markdown heading (## ...).
 * @param {string} [policiesPath]
 * @returns {Array<{id: string, type: 'policy', source: string, text: string, contentHash: string}>}
 */
export function chunkPolicies(policiesPath = DEFAULT_POLICIES_PATH) {
  if (!fs.existsSync(policiesPath)) {
    return [];
  }

  const raw = fs.readFileSync(policiesPath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const sections = [];
  let currentHeading = null;
  let currentLines = [];

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)$/);
    if (headingMatch) {
      if (currentHeading) {
        sections.push({ heading: currentHeading, body: currentLines.join('\n').trim() });
      }
      currentHeading = headingMatch[1].trim();
      currentLines = [];
    } else if (currentHeading) {
      currentLines.push(line);
    }
  }
  if (currentHeading) {
    sections.push({ heading: currentHeading, body: currentLines.join('\n').trim() });
  }

  return sections
    .filter((s) => s.body.length > 0)
    .map((s) => {
      const slug = slugify(s.heading);
      const id = `policy:${slug}`;
      const text = `${s.heading}\n${s.body}`;
      return {
        id,
        type: 'policy',
        source: `policies.md#${slug}`,
        text,
        contentHash: hashContent(`${id}:${text}`)
      };
    });
}

/**
 * Build all chunks across products, reviews, and store policies.
 * @param {Array<object>} products
 * @param {string} [policiesPath]
 */
export function buildAllChunks(products = [], policiesPath = DEFAULT_POLICIES_PATH) {
  const chunks = [];
  for (const product of products) {
    chunks.push(...chunkProduct(product));
  }
  chunks.push(...chunkPolicies(policiesPath));
  return chunks;
}
