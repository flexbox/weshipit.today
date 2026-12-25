/** @jest-environment node */
import fc from 'fast-check';

const mockLogActivity = jest.fn(async () => undefined);
jest.mock('./repository', () => ({
  logActivity: (...args: unknown[]) => mockLogActivity(...(args as [])),
  syncAll: async () => 0,
}));

// eslint-disable-next-line import/first
import {
  fetchPosting,
  type FreshnessSummary,
  freshnessNotice,
  runFreshnessCheck,
} from './freshness-runner';
// eslint-disable-next-line import/first
import type { Db } from './repository';

const NOW = new Date('2026-12-15T08:00:00Z');

const page = (status = 200) =>
  new Response('<html><body><h1>Développeur mobile</h1></body></html>', {
    headers: { 'content-type': 'text/html; charset=utf-8' },
    status,
  });

const redirect = (location: string) =>
  new Response(null, { headers: { location }, status: 302 });

/** A fetch that never answers: it only ends when its signal aborts. */
const hanging = (() => {
  const impl = jest.fn(
    (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        const abort = () =>
          reject(new DOMException('This operation was aborted', 'AbortError'));
        if (signal?.aborted) abort();
        else signal?.addEventListener('abort', abort, { once: true });
      }),
  );
  return impl as unknown as typeof fetch & jest.Mock;
})();

const slug = fc.stringMatching(/^[a-z0-9]{1,8}$/);
const postingUrl = fc
  .tuple(fc.constantFrom('jobs.example.com', 'careers.example.org'), slug)
  .map(([host, path]) => `https://${host}/offers/${path}`);

describe('fetchPosting out of time (fdc04b2b)', () => {
  it('fdc04b2b: once the run is out of time, no page is opened and nothing is said about the posting', async () => {
    await fc.assert(
      fc.asyncProperty(postingUrl, async (url) => {
        const fetchImpl = jest.fn(async () => page());
        const verdict = await fetchPosting(url, NOW, {
          fetchImpl: fetchImpl as unknown as typeof fetch,
          stop: AbortSignal.abort(),
        });
        expect(verdict).toBeNull();
        expect(fetchImpl).not.toHaveBeenCalled();
      }),
    );
  });

  it('fdc04b2b: a page cut short at any hop is postponed (null), a page that breaks by itself is a failed visit', async () => {
    await fc.assert(
      fc.asyncProperty(
        postingUrl,
        // The request that breaks, after this many redirects were followed.
        fc.integer({ max: 5, min: 0 }),
        fc.boolean(),
        async (url, breaksAt, outOfTime) => {
          const run = new AbortController();
          let calls = 0;
          const fetchImpl = jest.fn(async () => {
            calls += 1;
            if (calls <= breaksAt) return redirect(`${url}-${calls}`);
            if (outOfTime) run.abort();
            throw new DOMException('This operation was aborted', 'AbortError');
          });
          const verdict = await fetchPosting(url, NOW, {
            fetchImpl: fetchImpl as unknown as typeof fetch,
            stop: run.signal,
          });
          expect(verdict).toEqual(outOfTime ? null : { verdict: 'failed' });
          expect(fetchImpl).toHaveBeenCalledTimes(breaksAt + 1);
        },
      ),
      // The bug: a page still loading when the function was cut.
      { examples: [['https://jobs.example.com/offers/1', 0, true]] },
    );
  });
});

interface Posting {
  business_id: string;
  check_failures: number;
  id: string;
  status: 'live' | 'unverifiable';
  url: string;
}

const postings = fc
  .uniqueArray(postingUrl, { maxLength: 10, minLength: 1 })
  .chain((urls) =>
    fc.tuple(
      ...urls.map((url, index) =>
        fc.record({
          business_id: fc.constant(`business-${index}`),
          check_failures: fc.integer({ max: 2, min: 0 }),
          id: fc.constant(`posting-${index}`),
          status: fc.constantFrom('live' as const, 'unverifiable' as const),
          url: fc.constant(url),
        }),
      ),
    ),
  );

/** The two queries of the run: the list to check, then one UPDATE a posting. */
function database(rows: Posting[], refusedIds: ReadonlySet<string>) {
  const updated: string[] = [];
  const list = {
    in: () => list,
    limit: async () => ({ data: rows, error: null }),
    order: () => list,
  };
  const db = {
    from: () => ({
      select: () => list,
      update: () => ({
        eq: async (_column: string, id: string) => {
          updated.push(id);
          return {
            error: refusedIds.has(id) ? new Error('write refused') : null,
          };
        },
      }),
    }),
  } as unknown as Db;
  return { db, updated };
}

describe('runFreshnessCheck in its time budget (fdc04b2b, 3c3d142d)', () => {
  let logged: jest.SpyInstance;
  beforeEach(() => {
    logged = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    logged.mockRestore();
  });

  it('fdc04b2b: when the budget ends, the pages still loading are dropped and every posting is postponed: none is a failed visit, none is written', async () => {
    await fc.assert(
      fc.asyncProperty(postings, async (rows) => {
        hanging.mockClear();
        const { db, updated } = database(rows, new Set());
        const summary = await runFreshnessCheck(db, {
          fetchImpl: hanging,
          graceMs: 0,
          now: NOW,
          sameHostDelayMs: 0,
          timeBudgetMs: 5,
        });
        expect(summary).toMatchObject({
          checked: 0,
          failed: 0,
          postponed: rows.length,
        });
        // A failed visit would count against the posting, three strikes out.
        expect(updated).toEqual([]);
      }),
      { numRuns: 10 },
    );
  });

  it('fdc04b2b, 3c3d142d: every posting ends in exactly one count (checked, postponed or not saved), wherever the budget ends and whatever the database refuses', async () => {
    await fc.assert(
      fc.asyncProperty(
        postings,
        // The fake clock moves by this much at each page opened.
        fc.integer({ max: 400, min: 1 }),
        fc.integer({ max: 1_500, min: 0 }),
        fc.func(fc.constantFrom('live', 'gone', 'broken')),
        fc.func(fc.boolean()),
        async (rows, pageMs, budget, behaviourOf, refuses) => {
          let clock = 0;
          const fakeClock = jest
            .spyOn(Date, 'now')
            .mockImplementation(() => clock);
          const refused = new Set(
            rows.filter((row) => refuses(row.id)).map((row) => row.id),
          );
          const { db, updated } = database(rows, refused);
          const opened: string[] = [];
          const fetchImpl = jest.fn(async (input: RequestInfo | URL) => {
            opened.push(String(input));
            clock += pageMs;
            const behaviour = behaviourOf(String(input));
            if (behaviour === 'broken') throw new TypeError('fetch failed');
            return page(behaviour === 'gone' ? 404 : 200);
          });

          const summary = await runFreshnessCheck(db, {
            fetchImpl: fetchImpl as unknown as typeof fetch,
            now: NOW,
            sameHostDelayMs: 0,
            timeBudgetMs: budget,
          }).finally(() => fakeClock.mockRestore());

          expect(summary.checked + summary.postponed + summary.notSaved).toBe(
            rows.length,
          );
          expect(
            summary.live +
              summary.expired +
              summary.unverifiable +
              summary.failed,
          ).toBe(summary.checked);
          // Written: exactly the postings read. Postponed ones are untouched.
          expect([...updated].sort()).toEqual(
            rows
              .filter((row) => opened.includes(row.url))
              .map((row) => row.id)
              .sort(),
          );
          expect(summary.notSaved).toBe(
            rows.filter(
              (row) => opened.includes(row.url) && refused.has(row.id),
            ).length,
          );
          // No new page once the budget is spent.
          if (budget === 0) expect(opened).toEqual([]);
        },
      ),
      { numRuns: 40 },
    );
  });
});

const count = fc.integer({ max: 400, min: 0 });
const summaryArb: fc.Arbitrary<FreshnessSummary> = fc
  .record({
    expired: count,
    failed: count,
    live: count,
    notSaved: fc.oneof(fc.constant(0), count),
    postponed: fc.oneof(fc.constant(0), count),
    synced: count,
    unverifiable: count,
  })
  .map((parts) => ({
    ...parts,
    checked: parts.expired + parts.failed + parts.live + parts.unverifiable,
  }));

describe('freshnessNotice (a74ef81a, 3c3d142d)', () => {
  it('3c3d142d: results the database did not save are always counted in the notice, and a run only reads as empty when it is', () => {
    fc.assert(
      fc.property(summaryArb, (summary) => {
        const notice = freshnessNotice(summary);
        expect(notice.includes('non enregistré')).toBe(summary.notSaved > 0);
        if (summary.notSaved > 0) {
          expect(notice).toMatch(
            new RegExp(`(^|\\D)${summary.notSaved} résultats? non enregistré`),
          );
        }
        const nothingHappened =
          summary.checked === 0 &&
          summary.postponed === 0 &&
          summary.notSaved === 0;
        expect(notice.includes('aucune offre à vérifier')).toBe(
          nothingHappened,
        );
        expect(notice.includes('remise')).toBe(summary.postponed > 0);
      }),
      {
        examples: [
          // The bug: three pages read, none saved, and "aucune offre à vérifier".
          [
            {
              checked: 0,
              expired: 0,
              failed: 0,
              live: 0,
              notSaved: 3,
              postponed: 0,
              synced: 0,
              unverifiable: 0,
            },
          ],
        ],
      },
    );
  });

  it('a74ef81a: a failed visit is counted as a posting that could not be reached, never as a site down', () => {
    fc.assert(
      fc.property(summaryArb, (summary) => {
        fc.pre(summary.checked > 0 || summary.postponed > 0);
        const notice = freshnessNotice(summary);
        expect(notice).not.toMatch(/\bsites?\b/i);
        expect(notice).toContain(
          `${summary.failed} injoignable${summary.failed > 1 ? 's' : ''}`,
        );
        // The parts in brackets add up to the postings checked.
        const [, parts] = /\(([^)]*)\)/.exec(notice) ?? [];
        const numbers = (parts.match(/\d+/g) ?? []).map(Number);
        expect(numbers).toHaveLength(4);
        expect(numbers.reduce((a, b) => a + b, 0)).toBe(summary.checked);
      }),
    );
  });
});
