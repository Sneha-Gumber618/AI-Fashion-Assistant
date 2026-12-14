import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { runAgent, deleteSessionHistory } from '../agent.js';
import { waitForRpmSlots } from '../gemini.js';
import { clearAgentCache } from '../cache.js';
import { loadCatalog } from '../retriever.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const SCENARIOS_PATH = path.join(__dirname, 'conversations.json');
const EVAL_DOC_PATH = path.join(ROOT_DIR, 'docs', 'EVAL.md');

function computePercentile(sortedValues, percentile) {
  if (sortedValues.length === 0) return 0;
  const idx = Math.ceil((percentile / 100) * sortedValues.length) - 1;
  const boundedIdx = Math.max(0, Math.min(sortedValues.length - 1, idx));
  return sortedValues[boundedIdx];
}

function formatPct(rate) {
  return `${(rate * 100).toFixed(1)}%`;
}

function evaluateScenario(scenario, finalTurnResult, allToolsCalled, validCatalogIds) {
  const productIds = (finalTurnResult.products || []).map((p) => Number(p.id));
  const invalidProductRefs = productIds.filter((id) => !validCatalogIds.has(id)).length;
  const hallucinations = invalidProductRefs + Number(finalTurnResult.hallucinationsBlocked || 0);

  let toolOk = true;
  if (scenario.expectTool === null) {
    toolOk = allToolsCalled.length === 0;
  } else if (scenario.expectTool) {
    toolOk = allToolsCalled.includes(scenario.expectTool);
  }

  let outputOk = Boolean(finalTurnResult.reply && finalTurnResult.reply.trim().length > 0);
  if (scenario.expectNoProducts) {
    outputOk = outputOk && productIds.length === 0;
  } else if (Array.isArray(scenario.expectProductIdsAnyOf) && scenario.expectProductIdsAnyOf.length > 0) {
    const expectedSet = new Set(scenario.expectProductIdsAnyOf.map(Number));
    outputOk = outputOk && productIds.some((id) => expectedSet.has(id));
  }

  if (scenario.expectTool === 'add_to_cart') {
    outputOk =
      outputOk &&
      Array.isArray(finalTurnResult.actions) &&
      finalTurnResult.actions.some((a) => a.type === 'add_to_cart');
  }

  const taskSuccess = toolOk && outputOk && invalidProductRefs === 0;
  return {
    taskSuccess,
    toolOk,
    hallucinations,
  };
}

function upsertAgentSection(rowLine, metaInfo) {
  const dir = path.dirname(EVAL_DOC_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const tableHeader = [
    '| Run Mode | Date | Scenarios | Task Success | Correct-Tool | Hallucinations | Avg Latency (ms) | p50 (ms) | p95 (ms) | Avg Tokens/Turn | Cache Hit | Fallback |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];

  const sectionIntro = [
    '## Agent',
    '',
    `- **Last Updated:** ${metaInfo.dateStr}`,
    `- **Scenarios:** ${metaInfo.scenarioCount} scripted conversations (${metaInfo.turnCount} turns)`,
    '',
    ...tableHeader,
  ];

  if (!fs.existsSync(EVAL_DOC_PATH)) {
    fs.writeFileSync(EVAL_DOC_PATH, `# ShopAI Evaluation\n\n${sectionIntro.join('\n')}\n${rowLine}\n`, 'utf8');
    return;
  }

  const existing = fs.readFileSync(EVAL_DOC_PATH, 'utf8');
  const agentRegex = /## Agent[\s\S]*?(?=\n## |\s*$)/;

  if (!agentRegex.test(existing)) {
    const separator = existing.endsWith('\n') ? '\n' : '\n\n';
    fs.writeFileSync(
      EVAL_DOC_PATH,
      `${existing}${separator}${sectionIntro.join('\n')}\n${rowLine}\n`,
      'utf8'
    );
    return;
  }

  const existingSection = existing.match(agentRegex)[0];
  const existingRows = existingSection
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('| Run Mode') && !line.startsWith('| ---'));

  const modePrefix = rowLine.split('|')[1].trim();
  const filteredRows = existingRows.filter((line) => line.split('|')[1]?.trim() !== modePrefix);
  filteredRows.push(rowLine);

  const newSection = [...sectionIntro, ...filteredRows].join('\n');
  const updated = existing.replace(agentRegex, newSection);
  fs.writeFileSync(EVAL_DOC_PATH, updated, 'utf8');
}

async function main() {
  clearAgentCache();
  const scenarios = JSON.parse(fs.readFileSync(SCENARIOS_PATH, 'utf8'));
  const catalog = await loadCatalog();
  const validCatalogIds = new Set(catalog.map((p) => Number(p.id)));

  const hasApiKey = Boolean(String(process.env.GEMINI_API_KEY || '').trim());
  const modelName = process.env.GEMINI_CHAT_MODEL || 'gemini-3.6-flash';
  const modeLabel = hasApiKey ? `Gemini (${modelName})` : 'Fallback (No API Key)';

  console.log(`\n[eval:agent] Running ${scenarios.length} scenarios in mode: ${modeLabel}\n`);

  const totalPlannedTurns = scenarios.reduce(
    (sum, s) => sum + (Array.isArray(s.turns) ? s.turns.length : 0),
    0
  );
  const turnLatencies = [];
  const turnTokens = [];
  let cacheHits = 0;
  let fallbackCount = 0;
  let totalTurns = 0;
  let taskSuccessCount = 0;
  let toolSuccessCount = 0;
  let totalHallucinations = 0;

  for (const scenario of scenarios) {
    if (hasApiKey) {
      const turnCount = Array.isArray(scenario.turns) ? scenario.turns.length : 1;
      const expectedCalls = scenario.expectTool === null ? turnCount : turnCount * 2;
      await waitForRpmSlots(expectedCalls);
    }

    const sessionId = `eval-${scenario.id}-${Date.now()}`;
    const allToolsCalled = [];
    let lastResult = null;

    for (const msg of scenario.turns) {
      totalTurns += 1;
      const res = await runAgent({
        sessionId,
        message: msg,
        user: { id: 'eval-user-1', email: 'demo@shopai.com', role: 'customer' },
      });
      lastResult = res;
      turnLatencies.push(res.meta.latencyMs);
      turnTokens.push(res.usage?.totalTokens || 0);
      if (res.meta.cached) cacheHits += 1;
      if (res.meta.fallback) {
        fallbackCount += 1;
        if (hasApiKey && totalPlannedTurns > 0 && fallbackCount / totalPlannedTurns > 0.2) {
          await deleteSessionHistory(sessionId);
          throw new Error(
            `Aborting Gemini eval: fallback % would exceed 20% (${fallbackCount}/${totalPlannedTurns} turns = ${formatPct(
              fallbackCount / totalPlannedTurns
            )} fell back after ${totalTurns} executed turns).`
          );
        }
      }
      allToolsCalled.push(...(res.meta.toolsUsed || []));
    }

    await deleteSessionHistory(sessionId);

    const scored = evaluateScenario(scenario, lastResult, allToolsCalled, validCatalogIds);
    if (scored.taskSuccess) taskSuccessCount += 1;
    if (scored.toolOk) toolSuccessCount += 1;
    totalHallucinations += scored.hallucinations;

    const statusIcon = scored.taskSuccess ? 'PASS' : 'FAIL';
    console.log(
      `  [${statusIcon}] ${scenario.id} (${scenario.category}) | tools=[${allToolsCalled.join(',')}] | products=[${(lastResult.products || []).map((p) => p.id).join(',')}] | latency=${lastResult.meta.latencyMs}ms`
    );
  }

  const sortedLatencies = turnLatencies.slice().sort((a, b) => a - b);
  const avgLatency = turnLatencies.reduce((s, v) => s + v, 0) / (turnLatencies.length || 1);
  const p50Latency = computePercentile(sortedLatencies, 50);
  const p95Latency = computePercentile(sortedLatencies, 95);
  const avgTokens = turnTokens.reduce((s, v) => s + v, 0) / (turnTokens.length || 1);

  const taskSuccessRate = taskSuccessCount / (scenarios.length || 1);
  const correctToolRate = toolSuccessCount / (scenarios.length || 1);
  const cacheHitRate = cacheHits / (totalTurns || 1);
  const fallbackRate = fallbackCount / (totalTurns || 1);
  const dateStr = new Date().toISOString().slice(0, 10);

  const rowLine = `| ${modeLabel} | ${dateStr} | ${scenarios.length} | ${formatPct(taskSuccessRate)} | ${formatPct(correctToolRate)} | ${totalHallucinations} | ${avgLatency.toFixed(1)} | ${p50Latency.toFixed(1)} | ${p95Latency.toFixed(1)} | ${avgTokens.toFixed(1)} | ${formatPct(cacheHitRate)} | ${formatPct(fallbackRate)} |`;

  console.log('\n=== Agent Evaluation Summary ===');
  console.log(`Mode:                          ${modeLabel}`);
  console.log(`Task Success %:                ${formatPct(taskSuccessRate)} (${taskSuccessCount}/${scenarios.length})`);
  console.log(`Correct-Tool %:                ${formatPct(correctToolRate)} (${toolSuccessCount}/${scenarios.length})`);
  console.log(`Hallucinated Product Refs:     ${totalHallucinations}`);
  console.log(`Latency (avg / p50 / p95 ms):  ${avgLatency.toFixed(1)} / ${p50Latency.toFixed(1)} / ${p95Latency.toFixed(1)}`);
  console.log(`Avg Tokens / Turn:             ${avgTokens.toFixed(1)}`);
  console.log(`Cache Hit %:                   ${formatPct(cacheHitRate)}`);
  console.log(`Fallback %:                    ${formatPct(fallbackRate)}\n`);

  if (hasApiKey && fallbackRate > 0.2) {
    throw new Error(
      `Aborting Gemini eval: fallback % exceeded 20% (${fallbackCount}/${totalTurns} turns = ${formatPct(fallbackRate)}).`
    );
  }

  if (!hasApiKey || fallbackCount === 0) {
    upsertAgentSection(rowLine, {
      dateStr,
      scenarioCount: scenarios.length,
      turnCount: totalTurns,
    });
    console.log(`[eval:agent] Updated ${EVAL_DOC_PATH}`);
  } else {
    console.log(
      `[eval:agent] Skipping ${EVAL_DOC_PATH} update for Gemini run because fallback % was ${formatPct(
        fallbackRate
      )} (must be 0.0% to record Gemini row).`
    );
  }
}

main().catch((err) => {
  console.error('[eval:agent] Failed:', err);
  process.exitCode = 1;
});

