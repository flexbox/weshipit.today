#!/usr/bin/env node
/**
 * One-off: downloads company logos into apps/web/public/images/logos/ so the
 * site serves them itself instead of hot-linking the logo.dev CDN.
 *
 * Re-run only when a new tool or resource needs a logo:
 *   LOGO_DEV_TOKEN=pk_xxx node tools/fetch-company-logos.mjs
 *
 * Existing files are kept. Then regenerate the manifest it prints into
 * libs/ui/src/lib/tool-list/local-logos.ts. You can also drop a PNG named
 * <domain>.png in the folder by hand and add the domain to the manifest.
 */
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const token = process.env.LOGO_DEV_TOKEN;
if (!token) {
  console.error('Set LOGO_DEV_TOKEN (publishable key from logo.dev).');
  process.exit(1);
}

const root = new URL('..', import.meta.url).pathname;
const sources = [
  'apps/web/fixtures/tools.fixture.ts',
  'apps/web/pages/react-native-ui-inspiration.tsx',
];
const outDir = join(root, 'apps/web/public/images/logos');
mkdirSync(outDir, { recursive: true });

// Same logic as libs/utils extractDomainName.
function extractDomainName(url) {
  let d = url
    .trim()
    .replace(/\/+$/, '')
    .replace(/^https?:\/\//, '');
  if (d.includes('/')) return d.split('/')[0];
  if (d.split('.').length > 2) {
    if (d.endsWith('org')) return d;
    const p = d.split('.');
    return `${p[1]}.${p[2]}`;
  }
  return d;
}

const urls = sources.flatMap((file) => {
  const text = readFileSync(join(root, file), 'utf8');
  return [...text.matchAll(/(?:website_url|\burl): '([^']+)'/g)].map(
    (m) => m[1],
  );
});
const domains = [...new Set(urls.map(extractDomainName))].sort();

const ok = [];
for (const domain of domains) {
  const file = join(outDir, `${domain}.png`);
  if (existsSync(file)) {
    ok.push(domain);
    continue;
  }
  const res = await fetch(
    `https://img.logo.dev/${domain}?token=${token}&retina=true&format=png&fallback=404`,
  );
  if (!res.ok) {
    console.warn(`skip ${domain}: ${res.status}`);
    continue;
  }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  ok.push(domain);
  console.log(`saved ${domain}`);
}

console.log(`\n${ok.length}/${domains.length} logos available:`);
console.log(JSON.stringify(ok, null, 2));
