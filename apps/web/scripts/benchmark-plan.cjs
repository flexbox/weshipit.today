/**
 * Run from the repository root with Node:
 *   node apps/web/scripts/benchmark-plan.cjs --record /tmp/plan-before.json
 *   node apps/web/scripts/benchmark-plan.cjs --compare /tmp/plan-before.json
 *
 * Uses real content and production loaders, without network or React rendering.
 * Comparison requires identical inputs/outputs and >=10x faster glossary matching.
 */
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const [mode, filename] = process.argv.slice(2);
assert(
  ['--record', '--compare'].includes(mode) && filename,
  'Usage: node apps/web/scripts/benchmark-plan.cjs --record|--compare <file>',
);
const resultPath = path.resolve(filename);
process.env.NODE_ENV = 'production';
require('@swc-node/register');
process.chdir(path.join(__dirname, '..'));

const { getAllGlossaryTerms } = require('../utils/glossary.ts');
const { getPlanSlugs, getPlan } = require('../utils/plan.ts');
const { glossaryTermsIn } = require('../utils/plan-seo.ts');

const terms = getAllGlossaryTerms();
const slugs = getPlanSlugs();
assert(terms.length > 0 && slugs.length > 0, 'Content fixtures are missing');
const loadPlans = () => slugs.map((slug) => getPlan(slug));
const coldStart = performance.now();
const plans = loadPlans();
const coldPlanMs = performance.now() - coldStart;
assert(plans.every(Boolean), 'Every listed plan must load');
const texts = plans.map((plan) => `${plan.description}\n${plan.content}`);
const matchTerms = () => texts.map((text) => glossaryTermsIn(text, terms));
const outputs = {
  plans,
  // Include matches beyond the default ten-link limit in the equality check.
  allMatches: texts.map((text) => glossaryTermsIn(text, terms, Infinity)),
};
const inputHash = createHash('sha256')
  .update(JSON.stringify({ terms, texts, slugs }))
  .digest('hex');
const baseline =
  mode === '--compare' ? JSON.parse(fs.readFileSync(resultPath, 'utf8')) : null;
if (baseline) {
  assert.equal(process.version, baseline.node, 'Use the same Node version');
  assert.equal(inputHash, baseline.inputHash, 'Benchmark content changed');
  assert.deepStrictEqual(outputs, baseline.outputs, 'Plan outputs changed');
  console.log(
    'PASS: all plan fields and ordered glossary matches are identical',
  );
}

function measure(run) {
  for (let i = 0; i < 2; i++) run();
  const samples = [];
  for (let sample = 0; sample < 7; sample++) {
    const start = performance.now();
    for (let batch = 0; batch < 3; batch++) run();
    samples.push((performance.now() - start) / 3);
  }
  const sorted = [...samples].sort((a, b) => a - b);
  return { medianMs: sorted[3], minMs: sorted[0], maxMs: sorted[6], samples };
}

const timings = {
  glossaryMatching: measure(matchTerms),
  planLoading: measure(loadPlans),
};
const result = {
  node: process.version,
  inputHash,
  termCount: terms.length,
  planCount: plans.length,
  coldPlanMs,
  timings,
  outputs,
};
console.log(
  JSON.stringify(
    {
      node: result.node,
      terms: result.termCount,
      plans: result.planCount,
      coldPlanMs,
      timings,
    },
    null,
    2,
  ),
);
if (mode === '--record') {
  // Never accidentally replace the evidence used for comparison.
  fs.writeFileSync(resultPath, JSON.stringify(result, null, 2), { flag: 'wx' });
} else {
  const speedup =
    baseline.timings.glossaryMatching.medianMs /
    timings.glossaryMatching.medianMs;
  console.log(`Glossary matching speedup: ${speedup.toFixed(2)}x`);
  assert(
    speedup >= 10,
    `Expected >=10x faster matching, got ${speedup.toFixed(2)}x`,
  );
}
