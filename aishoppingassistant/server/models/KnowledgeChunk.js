import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const FALLBACK_CHUNKS_PATH = path.join(__dirname, '..', 'ai', 'data', 'chunks.json');

let mongooseInstance = null;
let KnowledgeChunkModel = null;
let initAttempted = false;

/**
 * Dynamically check whether Mongoose and server/config/database.js are present and connected.
 * Falls back cleanly to false when running without MongoDB or Mongoose installed.
 */
export async function isDbConnected() {
  try {
    const dbMod = await import('../config/database.js');
    if (typeof dbMod.isDatabaseConnected === 'function') {
      return Boolean(dbMod.isDatabaseConnected());
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Lazily initialize the Mongoose KnowledgeChunk model if mongoose is installed.
 */
export async function getKnowledgeChunkModel() {
  if (KnowledgeChunkModel) return KnowledgeChunkModel;
  if (initAttempted) return null;
  initAttempted = true;

  try {
    const mod = await import('mongoose');
    mongooseInstance = mod.default || mod;

    if (mongooseInstance.models?.KnowledgeChunk) {
      KnowledgeChunkModel = mongooseInstance.models.KnowledgeChunk;
      return KnowledgeChunkModel;
    }

    const knowledgeChunkSchema = new mongooseInstance.Schema(
      {
        chunkId: { type: String, required: true, unique: true, index: true },
        type: { type: String, enum: ['product', 'review', 'policy', 'faq'], required: true, index: true },
        productId: { type: Number, default: null, index: true },
        source: { type: String, default: '' },
        text: { type: String, required: true },
        embedding: { type: [Number], default: [] },
        contentHash: { type: String, required: true }
      },
      { timestamps: true }
    );

    KnowledgeChunkModel = mongooseInstance.model('KnowledgeChunk', knowledgeChunkSchema);
    return KnowledgeChunkModel;
  } catch {
    return null;
  }
}

function readFallbackChunksFile() {
  try {
    if (!fs.existsSync(FALLBACK_CHUNKS_PATH)) {
      return [];
    }
    const raw = fs.readFileSync(FALLBACK_CHUNKS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallbackChunksFile(chunks) {
  const dir = path.dirname(FALLBACK_CHUNKS_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const normalized = chunks.map((c) => ({
    chunkId: c.chunkId || c.id,
    type: c.type,
    ...(c.productId !== undefined && c.productId !== null ? { productId: Number(c.productId) } : {}),
    source: c.source || '',
    text: c.text,
    embedding: Array.isArray(c.embedding) ? c.embedding : [],
    contentHash: c.contentHash
  }));
  fs.writeFileSync(FALLBACK_CHUNKS_PATH, JSON.stringify(normalized, null, 2), 'utf8');
}

/**
 * Load all stored knowledge chunks from MongoDB when connected, or from server/ai/data/chunks.json otherwise.
 */
export async function loadStoredChunks() {
  if (await isDbConnected()) {
    const Model = await getKnowledgeChunkModel();
    if (Model) {
      try {
        const docs = await Model.find({}).lean();
        if (docs.length > 0) {
          return docs;
        }
      } catch {
        // Fall back to local file cache if Mongo read fails
      }
    }
  }
  return readFallbackChunksFile();
}

/**
 * Persist the full set of knowledge chunks to MongoDB when connected, or to server/ai/data/chunks.json when offline.
 */
export async function saveStoredChunks(chunks) {
  if (await isDbConnected()) {
    const Model = await getKnowledgeChunkModel();
    if (Model) {
      const keepIds = chunks.map((c) => c.chunkId || c.id);
      const ops = chunks.map((c) => {
        const chunkId = c.chunkId || c.id;
        return {
          updateOne: {
            filter: { chunkId },
            update: {
              $set: {
                chunkId,
                type: c.type,
                productId: c.productId !== undefined && c.productId !== null ? Number(c.productId) : null,
                source: c.source || '',
                text: c.text,
                embedding: Array.isArray(c.embedding) ? c.embedding : [],
                contentHash: c.contentHash
              }
            },
            upsert: true
          }
        };
      });
      if (ops.length > 0) {
        await Model.bulkWrite(ops, { ordered: false });
      }
      await Model.deleteMany({ chunkId: { $nin: keepIds } });
      return { storage: 'mongodb', count: chunks.length };
    }
  }

  writeFallbackChunksFile(chunks);
  return { storage: 'chunks.json', count: chunks.length };
}

/**
 * Replace all chunks belonging to a single productId (used by reindexProduct).
 */
export async function replaceProductChunks(productId, newChunks) {
  const numId = Number(productId);
  if (await isDbConnected()) {
    const Model = await getKnowledgeChunkModel();
    if (Model) {
      await Model.deleteMany({ productId: numId });
      if (newChunks.length > 0) {
        const docs = newChunks.map((c) => ({
          chunkId: c.chunkId || c.id,
          type: c.type,
          productId: numId,
          source: c.source || '',
          text: c.text,
          embedding: Array.isArray(c.embedding) ? c.embedding : [],
          contentHash: c.contentHash
        }));
        await Model.insertMany(docs, { ordered: false });
      }
      return { storage: 'mongodb', count: newChunks.length };
    }
  }

  const existing = readFallbackChunksFile().filter((c) => Number(c.productId) !== numId);
  const combined = [...existing, ...newChunks];
  writeFallbackChunksFile(combined);
  return { storage: 'chunks.json', count: newChunks.length };
}

export default {
  isDbConnected,
  getKnowledgeChunkModel,
  loadStoredChunks,
  saveStoredChunks,
  replaceProductChunks
};
