import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { baselineMatch } from './baselineMatcher.js';
import { loadCatalog, searchProducts } from '../retriever.js';
import { buildAllChunks } from '../chunker.js';
import { loadStoredChunks } from '../../models/KnowledgeChunk.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const QUERIES_PATH = path.join(__dirname, 'queries.json');
const EVAL_DOC_PATH = path.join(__dirname, '..', '..', '..', 'docs', 'EVAL.md');

function extractFiltersFromQuery(query) {
  const text = String(query || '').toLowerCase();
  const filters = {};
  const priceMatch = text.match(/(?:under|below|less than|<|₹|rs\.?)\s*(\d+)/i);
  if (priceMatch && priceMatch[1]) {
    filters.maxPrice = parseInt(priceMatch[1], 10);
  }
  if (text.includes('top rated') || text.includes('highly rated') || text.includes('best rating')) {
    filters.minRating = 4.5;
  }
  return filters;
}

function scoreSystem(resultsByQuery, queries) {
  const answerable = [];
  const outOfScope = [];

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    const ids = resultsByQuery[i].ids;
    const relSet = new Set(q.relevantProductIds);

    if (relSet.size === 0) {
      outOfScope.push(ids.length === 0 ? 1 : 0);
      continue;
    }

    const top3 = ids.slice(0, 3);
    const top5 = ids.slice(0, 5);
    const hit3 = top3.some((id) => relSet.has(id)) ? 1 : 0;
    const found5 = top5.filter((id) => relSet.has(id)).length;
    const recall5 = found5 / relSet.size;
    const firstIdx = top5.findIndex((id) => relSet.has(id));
    const mrr = firstIdx >= 0 ? 1 / (firstIdx + 1) : 0;

    answerable.push({ hit3, recall5, mrr });
  }

  const count = answerable.length || 1;
  const hitAt3 = answerable.reduce((s, r) => s + r.hit3, 0) / count;
  const recallAt5 = answerable.reduce((s, r) => s + r.recall5, 0) / count;
  const mrr = answerable.reduce((s, r) => s + r.mrr, 0) / count;
  const avgLatencyMs = resultsByQuery.reduce((s, r) => s + r.latencyMs, 0) / (resultsByQuery.length || 1);
  const oosCorrect = outOfScope.reduce((s, v) => s + v, 0);
  const oosRejection = outOfScope.length
    ? oosCorrect / outOfScope.length
    : 1;

  return {
    hitAt3,
    recallAt5,
    mrr,
    avgLatencyMs,
    oosRejection,
    oosCorrect,
    answerableCount: answerable.length,
    oosCount: outOfScope.length
  };
}

function formatPct(val) {
  return `${(val * 100).toFixed(1)}%`;
}

function buildRetrievalSection({ dateStr, catalogSize, chunkCount, modeLabel, baselineStats, ragStats, totalQueries }) {
  const lines = [
    '## Retrieval',
    '',
    `- **Date:** ${dateStr}`,
    `- **Catalog Size:** ${catalogSize} products (${chunkCount} indexed chunks)`,
    `- **Query Set:** ${totalQueries} queries (${baselineStats.answerableCount} answerable + ${baselineStats.oosCount} out-of-scope)`,
    `- **RAG Mode:** ${modeLabel}`,
    '',
    '| System | Hit@3 | Recall@5 | MRR | Avg Latency (ms) | Out-of-Scope Rejection |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    `| Baseline (Regex) | ${formatPct(baselineStats.hitAt3)} | ${formatPct(baselineStats.recallAt5)} | ${baselineStats.mrr.toFixed(3)} | ${baselineStats.avgLatencyMs.toFixed(2)} | ${formatPct(baselineStats.oosRejection)} |`,
    `| RAG (Retriever) | ${formatPct(ragStats.hitAt3)} | ${formatPct(ragStats.recallAt5)} | ${ragStats.mrr.toFixed(3)} | ${ragStats.avgLatencyMs.toFixed(2)} | ${formatPct(ragStats.oosRejection)} |`
  ];
  return lines.join('\n');
}

function upsertEvalMarkdown(sectionContent) {
  const dir = path.dirname(EVAL_DOC_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(EVAL_DOC_PATH)) {
    fs.writeFileSync(EVAL_DOC_PATH, `# ShopAI Evaluation\n\n${sectionContent}\n`, 'utf8');
    return;
  }

  const existing = fs.readFileSync(EVAL_DOC_PATH, 'utf8');
  const sectionRegex = /## Retrieval[\s\S]*?(?=\n## |\s*$)/;
  if (sectionRegex.test(existing)) {
    const updated = existing.replace(sectionRegex, sectionContent);
    fs.writeFileSync(EVAL_DOC_PATH, updated, 'utf8');
  } else {
    const separator = existing.endsWith('\n') ? '\n' : '\n\n';
    fs.writeFileSync(EVAL_DOC_PATH, `${existing}${separator}${sectionContent}\n`, 'utf8');
  }
}

async function main() {
  const queries = JSON.parse(fs.readFileSync(QUERIES_PATH, 'utf8'));
  const catalog = await loadCatalog();
  const storedChunks = await loadStoredChunks();
  const hasEmbeddings = storedChunks.some((c) => Array.isArray(c.embedding) && c.embedding.length > 0);
  const chunkCount = storedChunks.length || buildAllChunks(catalog).length;
  const modeLabel = hasEmbeddings
    ? 'Hybrid (0.7 Semantic Cosine + 0.3 Keyword Overlap)'
    : 'Keyword-Only Fallback (no stored embeddings — run `npm run embed` with valid GEMINI_API_KEY for semantic vectors)';

  // Warm catalog & chunk index once before per-query timing
  await searchProducts({ query: '', k: 1 });

  const baselineResults = [];
  const ragResults = [];

  for (const item of queries) {
    const t0 = performance.now();
    const baseHits = baselineMatch(item.query, catalog).slice(0, 5).map((p) => Number(p.id));
    const t1 = performance.now();
    baselineResults.push({ ids: baseHits, latencyMs: t1 - t0 });

    const filters = extractFiltersFromQuery(item.query);
    const r0 = performance.now();
    const ragHits = await searchProducts({ query: item.query, filters, k: 5 });
    const r1 = performance.now();
    ragResults.push({ ids: ragHits.map((p) => Number(p.id)), latencyMs: r1 - r0 });
  }

  const baselineStats = scoreSystem(baselineResults, queries);
  const ragStats = scoreSystem(ragResults, queries);
  const dateStr = new Date().toISOString().slice(0, 10);

  const section = buildRetrievalSection({
    dateStr,
    catalogSize: catalog.length,
    chunkCount,
    modeLabel,
    baselineStats,
    ragStats,
    totalQueries: queries.length
  });

  console.log('\n' + section + '\n');
  console.log(
    `[eval:retrieval] Out-of-scope empty-result accuracy: RAG ${ragStats.oosCorrect}/${ragStats.oosCount}, Baseline ${baselineStats.oosCorrect}/${baselineStats.oosCount}`
  );
  upsertEvalMarkdown(section);
  console.log(`[eval:retrieval] Updated ${EVAL_DOC_PATH}`);
}

main().catch((err) => {
  console.error('[eval:retrieval] Failed:', err);
  process.exitCode = 1;
});
