import fc from 'fast-check';

import { SITE_URL } from '../lib/site';
import { buildRobots, buildSitemap } from './metadata-routes';
import robots from './robots';
import sitemap from './sitemap';

// Any absolute origin the app could be served from, no trailing slash.
const siteUrl = fc.oneof(
  fc.constant(SITE_URL),
  fc.constant('https://9frameworks.weshipit.today'),
  fc
    .webUrl({ withFragments: false, withQueryParameters: false })
    .map((url) => new URL(url).origin),
);

function checkSitemap(base: string, entries: { url: string }[]) {
  const urls = entries.map((entry) => entry.url);
  expect(urls.length).toBeGreaterThan(0);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).toContain(base);
  for (const url of urls) {
    expect(url.startsWith(base)).toBe(true);
    expect(url).not.toContain('?');
    const path = url.slice(base.length);
    // Shared grids (/g, /y) are query-string variants: never in the sitemap.
    expect(path).not.toMatch(/^\/(g|y)(\/|$)/);
    expect(() => new URL(url)).not.toThrow();
  }
}

describe('sitemap and robots', () => {
  // Proof for the builders: buildSitemap returns exactly [base, base/create,
  // base/years]. Three distinct suffixes ('', '/create', '/years') appended to
  // the same base are pairwise distinct; none is '/g' or '/y'; a base origin
  // has no '?', and the suffixes add none. robots.sitemap is the template
  // `${base}/sitemap.xml`. This covers every base string.
  it('e9d023c2: every sitemap URL is a unique, query-free page of the site, never /g or /y', () => {
    fc.assert(
      fc.property(siteUrl, (base) => {
        checkSitemap(base, buildSitemap(base));
      }),
      { examples: [['https://9frameworks.weshipit.today']] },
    );
  });

  it('e9d023c2: robots points crawlers at the sitemap of the same site', () => {
    fc.assert(
      fc.property(siteUrl, (base) => {
        const r = buildRobots(base);
        expect(r.sitemap).toBe(`${base}/sitemap.xml`);
        expect(r.host).toBe(base);
      }),
    );
  });

  it('e9d023c2: the served /sitemap.xml and /robots.txt use SITE_URL', () => {
    checkSitemap(SITE_URL, sitemap());
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  // In jest SITE_URL is the localhost fallback, so a route that hardcoded
  // localhost (or the production domain) would pass the check above. Reload
  // the real routes under a generated NEXT_PUBLIC_SITE_URL: they must follow it.
  it('e9d023c2: the served routes follow SITE_URL for any configured origin', () => {
    fc.assert(
      fc.property(siteUrl, (base) => {
        const saved = process.env;
        process.env = { ...saved, NEXT_PUBLIC_SITE_URL: base };
        type Served = {
          robots: { host?: string; sitemap?: string | string[] };
          sitemap: { url: string }[];
        };
        const routes = {} as Served;
        try {
          jest.isolateModules(() => {
            /* eslint-disable @typescript-eslint/no-require-imports */
            routes.robots = require('./robots').default();
            routes.sitemap = require('./sitemap').default();
            /* eslint-enable @typescript-eslint/no-require-imports */
          });
        } finally {
          process.env = saved;
        }
        checkSitemap(base, routes.sitemap);
        expect(routes.robots.sitemap).toBe(`${base}/sitemap.xml`);
        expect(routes.robots.host).toBe(base);
      }),
      { numRuns: 40 },
    );
  });
});
