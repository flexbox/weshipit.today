/**
 * Full production build, with Nx result-cache hits disabled:
 *   node apps/web/scripts/benchmark-build.cjs --record /tmp/build-before.json
 *   node apps/web/scripts/benchmark-build.cjs --compare /tmp/build-before.json --record /tmp/build-after.json
 *
 * Each run measures one cold Next.js cache and two warm rebuilds. It checks
 * rendered HTML, page props, routes and revalidation settings. Build IDs,
 * generated asset links and hydration scripts are excluded from comparison.
 * Network calls remain real: changed upstream data fails the output check.
 */
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { parseArgs } = require('node:util');
const { JSDOM } = require('jsdom');

const { values } = parseArgs({
  options: {
    compare: { type: 'string' },
    record: { type: 'string' },
  },
});
assert(values.record, 'Pass --record <new result file>');
const resultFile = path.resolve(values.record);
assert(!fs.existsSync(resultFile), 'Refusing to overwrite benchmark evidence');
const baseline = values.compare
  ? JSON.parse(fs.readFileSync(path.resolve(values.compare), 'utf8'))
  : null;
if (baseline)
  assert.equal(baseline.node, process.version, 'Node version changed');

const root = path.resolve(__dirname, '../../..');
const dist = path.join(root, 'dist/apps/web/.next');
const cache = path.join(dist, 'cache');
const backup = path.join(path.dirname(dist), `cache-benchmark-${process.pid}`);
assert(!fs.existsSync(backup), 'Cache backup already exists');

function filesIn(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

function fingerprint() {
  const buildId = fs.readFileSync(path.join(dist, 'BUILD_ID'), 'utf8').trim();
  const escapedBuildId = buildId.replace(/[|\\{}()[\]^$+*?.-]/g, '\\$&');
  const normalize = (text) =>
    text
      .replaceAll(escapedBuildId, '<BUILD_ID>')
      .replaceAll(buildId, '<BUILD_ID>');
  const readJson = (file) =>
    JSON.parse(fs.readFileSync(path.join(dist, file), 'utf8'), (_key, value) =>
      typeof value === 'string' ? normalize(value) : value,
    );
  const pages = {};
  for (const router of ['pages', 'app']) {
    const directory = path.join(dist, 'server', router);
    for (const file of filesIn(directory)
      .filter((file) => file.endsWith('.html'))
      .sort()) {
      const dom = new JSDOM(normalize(fs.readFileSync(file, 'utf8')));
      const { document } = dom.window;
      const nextData = document.querySelector('#__NEXT_DATA__');
      const props = nextData ? JSON.parse(nextData.textContent).props : null;
      for (const script of document.querySelectorAll('script')) {
        if (script.type !== 'application/ld+json') script.remove();
      }
      for (const link of document.querySelectorAll('link[href^="/_next/"]')) {
        link.remove();
      }
      const html = document.documentElement.outerHTML;
      pages[`${router}/${path.relative(directory, file)}`] = createHash(
        'sha256',
      )
        .update(JSON.stringify({ html, props }))
        .digest('hex');
      dom.window.close();
    }
  }
  const { routes, dynamicRoutes, notFoundRoutes } = readJson(
    'prerender-manifest.json',
  );
  const routesManifest = readJson('routes-manifest.json');
  return { pages, routes, dynamicRoutes, notFoundRoutes, routesManifest };
}

const runs = [];
let outputs;
try {
  for (const kind of ['cold', 'warm', 'warm']) {
    if (kind === 'cold' && fs.existsSync(cache)) fs.renameSync(cache, backup);
    const start = performance.now();
    const result = spawnSync(
      process.execPath,
      [
        path.join(root, 'node_modules/.bin/nx'),
        'build',
        'web',
        '--skip-nx-cache',
        '--output-style=static',
      ],
      {
        cwd: root,
        encoding: 'utf8',
        env: {
          ...process.env,
          NEXT_TELEMETRY_DISABLED: '1',
          NX_DAEMON: 'false',
        },
        maxBuffer: 16 * 1024 * 1024,
      },
    );
    const wallMs = performance.now() - start;
    if (result.error) throw result.error;
    if (result.status !== 0) {
      process.stderr.write(result.stdout + result.stderr);
      throw new Error(`Build failed (${result.status ?? result.signal})`);
    }
    const events = fs
      .readFileSync(path.join(dist, 'trace'), 'utf8')
      .trim()
      .split('\n')
      .flatMap((line) => JSON.parse(line));
    const phases = {};
    for (const name of [
      'run-turbopack',
      'run-typescript',
      'static-check',
      'static-generation',
    ]) {
      const event = events.find((event) => event.name === name);
      assert(event, `Missing build phase: ${name}`);
      phases[name] = event.duration / 1000;
    }
    const run = { kind, wallMs, phases };
    runs.push(run);
    console.log(JSON.stringify(run));
    const current = fingerprint();
    if (outputs) {
      assert.deepStrictEqual(
        current,
        outputs,
        'Output changed between identical builds',
      );
    }
    outputs = current;
  }
  const result = { node: process.version, runs, outputs };
  fs.writeFileSync(resultFile, JSON.stringify(result, null, 2), { flag: 'wx' });
  if (baseline) {
    assert.deepStrictEqual(outputs, baseline.outputs, 'Build output changed');
    console.log(
      'PASS: rendered pages, page props, routes and revalidation are identical',
    );
    for (const kind of ['cold', 'warm']) {
      const average = (runs) => {
        const times = runs
          .filter((run) => run.kind === kind)
          .map((run) => run.wallMs);
        return times.reduce((sum, time) => sum + time, 0) / times.length;
      };
      console.log(
        `${kind}: ${(average(baseline.runs) / average(runs)).toFixed(2)}x faster`,
      );
    }
  }
} finally {
  if (fs.existsSync(backup)) {
    // Keep the new warm cache, or restore the old one if the build failed early.
    if (fs.existsSync(cache)) fs.rmSync(backup, { recursive: true });
    else fs.renameSync(backup, cache);
  }
}
