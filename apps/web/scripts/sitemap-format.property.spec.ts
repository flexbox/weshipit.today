/**
 * @jest-environment node
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import fc from 'fast-check';
import {
  escapeXml,
  isoWeekEnd,
  renderSitemap,
  SITE_URL,
  type SitemapEntry,
  toIsoDate,
} from './sitemap-format';

/**
 * sitemapEntries() lives in a Node ESM script that reads the content
 * folders, so run it in Node (as the build does) and test its real output.
 */
function generatorOutput(): {
  entries: SitemapEntry[];
  excluded: string[];
  xml: string;
} {
  const script = join(__dirname, 'generate-sitemap.mts');
  const code = `
    const m = await import(${JSON.stringify(script)});
    const entries = m.sitemapEntries();
    process.stdout.write(JSON.stringify({ entries, excluded: m.EXCLUDED_PAGES, xml: m.renderSitemap(entries) }));
  `;
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
        '--disable-warning=ExperimentalWarning',
        '--input-type=module',
        '-e',
        code,
      ],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    ),
  );
}

const DAY = 86_400_000;
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

describe('sitemap generator (bfea1ed1)', () => {
  const { entries, excluded, xml } = generatorOutput();

  it('bfea1ed1: locs are unique, sorted, root-relative and never an excluded page', () => {
    const locs = entries.map((e) => e.loc);
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs).toEqual([...locs].sort((a, b) => a.localeCompare(b)));
    for (const loc of locs) {
      expect(loc.startsWith('/')).toBe(true);
      expect(excluded).not.toContain(loc);
    }
    // The stale file listed its own index: never list a sitemap.
    expect(locs.some((l) => /sitemap/i.test(l))).toBe(false);
    for (const e of entries)
      if (e.lastmod) expect(e.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('bfea1ed1: the rendered XML has one <url> per entry and the root as SITE_URL with no trailing slash', () => {
    expect(xml.match(/<url>/g)).toHaveLength(entries.length);
    expect(xml).toContain(`<loc>${SITE_URL}</loc>`);
    expect(xml).not.toContain(`<loc>${SITE_URL}/</loc>`);
  });

  it('bfea1ed1: renderSitemap gives one escaped <url> per entry, with YYYY-MM-DD lastmods', () => {
    const entry = fc.record({
      lastmod: fc.option(
        fc
          .date({
            max: new Date('2100-01-01'),
            min: new Date('2000-01-01'),
            noInvalidDate: true,
          })
          .map(isoDate),
        { nil: undefined },
      ),
      loc: fc.oneof(
        fc.constant('/'),
        fc
          .array(
            fc
              .string({ maxLength: 8, minLength: 1 })
              .map((s) => s.replace(/\//g, '')),
            { maxLength: 3, minLength: 1 },
          )
          .filter((parts) => parts.every(Boolean))
          .map((parts) => `/${parts.join('/')}`),
      ),
    });
    fc.assert(
      fc.property(fc.array(entry, { maxLength: 15 }), (list) => {
        const out = renderSitemap(list);
        const urls = [
          ...out.matchAll(
            /<url><loc>([^<]*)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?<\/url>/g,
          ),
        ];
        expect(urls).toHaveLength(list.length);
        urls.forEach(([, loc, lastmod], i) => {
          const expected = `${SITE_URL}${list[i].loc === '/' ? '' : list[i].loc}`;
          expect(loc).toBe(escapeXml(expected));
          expect(loc).not.toMatch(/[<>]|&(?!amp;|lt;|gt;)/);
          expect(lastmod).toBe(list[i].lastmod);
        });
      }),
      {
        examples: [
          [
            [
              { lastmod: undefined, loc: '/' },
              { lastmod: '2026-05-24', loc: '/a&b' },
            ],
          ],
        ],
      },
    );
  });
});

describe('isoWeekEnd / toIsoDate', () => {
  /** ISO week number of a UTC date, computed independently (Thursday rule). */
  function isoWeek(date: Date): { week: number; year: number } {
    const thursday = new Date(
      date.getTime() + (3 - ((date.getUTCDay() + 6) % 7)) * DAY,
    );
    const year = thursday.getUTCFullYear();
    const jan1 = Date.UTC(year, 0, 1);
    return {
      week: 1 + Math.floor((thursday.getTime() - jan1) / DAY / 7),
      year,
    };
  }

  it('bfea1ed1: isoWeekEnd(`${y}-W${w}`) is a Sunday in that ISO week, 6 days after its Monday', () => {
    fc.assert(
      fc.property(
        fc.integer({ max: 2200, min: 1970 }),
        fc.integer({ max: 52, min: 1 }),
        (year, week) => {
          const sunday = isoWeekEnd(
            `${year}-W${String(week).padStart(2, '0')}`,
          );
          expect(sunday).toMatch(/^\d{4}-\d{2}-\d{2}$/);
          const date = new Date(`${sunday}T00:00:00Z`);
          expect(date.getUTCDay()).toBe(0);
          expect(isoWeek(date)).toEqual({ week, year });
          const monday = new Date(date.getTime() - 6 * DAY);
          expect(monday.getUTCDay()).toBe(1);
          expect(isoWeek(monday)).toEqual({ week, year });
          // Unpadded and lowercase slugs give the same day.
          expect(isoWeekEnd(`${year}-w${week}`)).toBe(sunday);
        },
      ),
      {
        examples: [
          [2026, 21],
          [2026, 1],
          [2020, 53 - 1],
          [2021, 1],
        ],
      },
    );
  });

  // Proof: the regex only accepts \d{4}-W\d{1,2}; anything else returns
  // undefined before any date math.
  it('returns undefined for anything that is not YYYY-Www', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 12 }), (s) => {
        fc.pre(!/^\d{4}-W\d{1,2}$/i.test(s));
        expect(isoWeekEnd(s)).toBeUndefined();
      }),
    );
  });

  // Proof: the Date branch returns toISOString().slice(0, 10) of a valid
  // date (always YYYY-MM-DD for years 0–9999); the string branch only runs
  // when the value starts with \d{4}-\d{2}-\d{2} and returns those 10
  // characters; everything else is undefined.
  it('toIsoDate returns undefined or a 10-character YYYY-MM-DD for any input', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.anything(),
          fc.date({ max: new Date('9999-12-31'), min: new Date('0000-01-01') }),
          fc.string().map((s) => `2026-05-24${s}`),
        ),
        (value) => {
          const out = toIsoDate(value);
          if (out !== undefined) {
            expect(out).toHaveLength(10);
            expect(out).toMatch(/^\d{4}-\d{2}-\d{2}$/);
          }
        },
      ),
      { examples: [[new Date(Number.NaN)], ['2026-05-24T10:00:00Z'], [null]] },
    );
  });

  // COUNTEREXAMPLE: toIsoDate checks the shape, not the calendar, so
  // "2026-13-45" (or "0000-00-00") comes back as a lastmod Google rejects.
  // The content files hold real dates today. Source left unchanged.
  it.failing('toIsoDate returns only real calendar dates', () => {
    fc.assert(
      fc.property(fc.stringMatching(/^\d{4}-\d{2}-\d{2}$/), (s) => {
        const out = toIsoDate(s);
        if (out !== undefined)
          expect(isoDate(new Date(`${out}T00:00:00Z`))).toBe(out);
      }),
      { examples: [['2026-13-45']] },
    );
  });
});
