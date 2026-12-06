import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_PRODUCTS } from '../../src/data/products.js';
import { buildAllChunks } from './chunker.js';
import { isDbConnected, loadStoredChunks, saveStoredChunks } from '../models/KnowledgeChunk.js';

const __filename = fileURLToPath(import.meta.url);

const DEFAULT_EMBED_MODEL = 'gemini-embedding-001';
const OUTPUT_DIMENSIONALITY = 768;
const DEFAULT_BATCH_SIZE = 32;
const MAX_RETRIES = 3;

let aiClient = null;

function getAiClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is not set');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err) {
  const status = err?.status ?? err?.code;
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return false;
  }
  return true;
}

async function embedBatchWithRetry(client, model, batchTexts, taskType) {
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await client.models.embedContent({
        model,
        contents: batchTexts,
        config: {
          taskType,
          outputDimensionality: OUTPUT_DIMENSIONALITY
        }
      });

      const vectors = (response?.embeddings || []).map((e) => e.values);
      if (vectors.length !== batchTexts.length || vectors.some((v) => !Array.isArray(v) || v.length === 0)) {
        throw new Error(`Unexpected embedding count/shape returned (${vectors.length} for ${batchTexts.length} inputs)`);
      }
      return vectors;
    } catch (err) {
      lastError = err;
      if (attempt === MAX_RETRIES || !isRetryableError(err)) {
        throw err;
      }
      const backoffMs = 500 * Math.pow(2, attempt);
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

/**
 * Embed an array of texts using Gemini Embeddings API (free tier friendly, batched, 768 dims).
 * @param {string[]} texts
 * @param {string} [taskType='RETRIEVAL_DOCUMENT']
 * @returns {Promise<number[][]>}
 */
export async function embedTexts(texts, taskType = 'RETRIEVAL_DOCUMENT') {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const model = process.env.GEMINI_EMBED_MODEL || DEFAULT_EMBED_MODEL;
  const client = getAiClient();
  const allVectors = [];

  for (let i = 0; i < texts.length; i += DEFAULT_BATCH_SIZE) {
    const batch = texts.slice(i, i + DEFAULT_BATCH_SIZE);
    const vectors = await embedBatchWithRetry(client, model, batch, taskType);
    allVectors.push(...vectors);
  }

  return allVectors;
}

async function loadProductsForIndex() {
  if (await isDbConnected()) {
    try {
      const mod = await import('../models/Product.js');
      const Product = mod.default || mod.Product;
      if (Product) {
        const docs = await Product.find({}).lean();
        if (docs.length > 0) return docs;
      }
    } catch {
      // Fallback to INITIAL_PRODUCTS when Product model is unavailable
    }
  }
  return INITIAL_PRODUCTS;
}

/**
 * Build or incrementally update the RAG vector index, skipping chunks with matching contentHash.
 */
export async function buildIndex({ products } = {}) {
  const startedAt = Date.now();
  const catalog = Array.isArray(products) ? products : await loadProductsForIndex();
  const chunks = buildAllChunks(catalog);

  const existingChunks = await loadStoredChunks();
  const existingById = new Map();
  for (const item of existingChunks) {
    const key = item.chunkId || item.id;
    if (key) existingById.set(key, item);
  }

  const toEmbed = [];
  const toEmbedIndices = [];
  const finalChunks = chunks.map((chunk, idx) => {
    const prev = existingById.get(chunk.id);
    if (
      prev &&
      prev.contentHash === chunk.contentHash &&
      Array.isArray(prev.embedding) &&
      prev.embedding.length === OUTPUT_DIMENSIONALITY
    ) {
      return {
        chunkId: chunk.id,
        type: chunk.type,
        ...(chunk.productId !== undefined ? { productId: chunk.productId } : {}),
        source: chunk.source || '',
        text: chunk.text,
        embedding: prev.embedding,
        contentHash: chunk.contentHash
      };
    }

    toEmbed.push(chunk.text);
    toEmbedIndices.push(idx);
    return {
      chunkId: chunk.id,
      type: chunk.type,
      ...(chunk.productId !== undefined ? { productId: chunk.productId } : {}),
      source: chunk.source || '',
      text: chunk.text,
      embedding: [],
      contentHash: chunk.contentHash
    };
  });

  if (toEmbed.length > 0) {
    const embeddings = await embedTexts(toEmbed, 'RETRIEVAL_DOCUMENT');
    for (let i = 0; i < toEmbedIndices.length; i++) {
      finalChunks[toEmbedIndices[i]].embedding = embeddings[i];
    }
  }

  const saved = await saveStoredChunks(finalChunks);
  const durationMs = Date.now() - startedAt;

  return {
    totalChunks: finalChunks.length,
    embeddedCount: toEmbed.length,
    skippedCount: finalChunks.length - toEmbed.length,
    durationMs,
    storage: saved.storage
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isCli) {
  buildIndex()
    .then((stats) => {
      console.log(
        `[embed] Indexed ${stats.totalChunks} chunks (${stats.embeddedCount} embedded, ${stats.skippedCount} skipped) into ${stats.storage} in ${stats.durationMs}ms.`
      );
    })
    .catch((err) => {
      console.error('[embed] Failed to build embedding index:', err?.message || err);
      process.exitCode = 1;
    });
}
