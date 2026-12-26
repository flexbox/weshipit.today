import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import { formatAppsByCategory } from '../components/french-react-native-apps/format-apps-by-category';
import { frenchAppsFixture } from '../fixtures/french-apps.fixture';

/**
 * Three fixes that were each made by hand in a few pages. Nothing but the
 * source says whether the next page repeats the mistake, so these read the
 * source: every file is one case.
 */
const appDir = path.resolve(__dirname, '..');
const SOURCE_DIRS = ['app', 'components', 'pages', 'utils'];

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.tsx?$/.test(entry.name) && !/\.spec\.tsx?$/.test(entry.name)
      ? [full]
      : [];
  });
}

const sources = SOURCE_DIRS.flatMap((dir) => walk(path.join(appDir, dir))).map(
  (file) => ({
    file: path.relative(appDir, file),
    text: fs.readFileSync(file, 'utf8'),
  }),
);

/** `'@type': 'Service'` objects of a file, with the keys written in them. */
function structuredData(file: string, text: string) {
  const found: { keys: string[]; line: number; type: string }[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const keys: string[] = [];
      let type: string | undefined;
      for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        const { name } = property;
        if (!ts.isIdentifier(name) && !ts.isStringLiteral(name)) continue;
        keys.push(name.text);
        if (
          name.text === '@type' &&
          ts.isStringLiteralLike(property.initializer)
        )
          type = property.initializer.text;
      }
      if (type)
        found.push({
          keys,
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
          type,
        });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe('page sources', () => {
  it('reads the pages (the checks below are not empty)', () => {
    expect(sources.length).toBeGreaterThan(100);
    expect(
      sources.some(({ text }) => text.includes("'@type': 'Service'")),
    ).toBe(true);
  });

  // NextHead and resolvePageSeo already write the canonical of every page:
  // a second one by hand makes two, and Google picks neither.
  it('66d68f2c: no page or component writes its own canonical link', () => {
    const offenders = sources
      .filter(({ file }) => file !== path.join('components', 'next-head.tsx'))
      .filter(({ text }) => /rel\s*[=:]\s*\{?\s*["']canonical["']/.test(text))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it('1db55cfa: no Service carries a review, and every Product has offers, a review or a rating', () => {
    const offenders = sources
      .filter(({ text }) => text.includes('@type'))
      .flatMap(({ file, text }) =>
        structuredData(file, text)
          .filter(
            ({ keys, type }) =>
              (type === 'Service' && keys.includes('review')) ||
              (type === 'Product' &&
                !['aggregateRating', 'offers', 'review'].some((key) =>
                  keys.includes(key),
                )),
          )
          .map(({ line, type }) => `${file}:${line} (${type})`),
      );
    expect(offenders).toEqual([]);
  });

  // next/image refuses a remote image whose host next.config.js does not
  // list. The logos used to be signed Airtable URLs, which also expire.
  it('31fad1bc: every French app logo comes from a host next/image may load', () => {
    const config = fs.readFileSync(path.join(appDir, 'next.config.js'), 'utf8');
    const allowed = [...config.matchAll(/hostname: '([^']+)'/g)].map(
      ([, host]) => host,
    );
    const mayLoad = (host: string) =>
      allowed.some((pattern) =>
        pattern.startsWith('**.')
          ? host.endsWith(pattern.slice(2))
          : host === pattern,
      );
    const logos = formatAppsByCategory(frenchAppsFixture.records).flatMap(
      (category) => category.apps.map((app) => app.logo_url),
    );
    expect(logos.length).toBeGreaterThan(10);
    const offenders = logos.filter((logo) => {
      const url = new URL(logo, 'https://weshipit.today');
      // A path under /public needs no permission.
      if (logo.startsWith('/')) return false;
      return (
        url.protocol !== 'https:' ||
        !mayLoad(url.hostname) ||
        url.hostname.endsWith('airtableusercontent.com')
      );
    });
    expect(offenders).toEqual([]);
  });
});
