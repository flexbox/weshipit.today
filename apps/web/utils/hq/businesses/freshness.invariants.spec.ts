/** @jest-environment node */
import fc from 'fast-check';
import {
  applyVerdict,
  classifyPage,
  type FreshnessVerdict,
  isLinkedinUrl,
  MAX_CHECK_FAILURES,
  type PostingCheckState,
} from './freshness';
import { fetchPosting, isPublicHttpUrl } from './freshness-runner';
import { EXPIRED_REASONS, POSTING_STATUSES } from './model';

const NOW = new Date('2026-12-14T08:00:00Z');

/** Every verdict `classifyPage` can give: 2 + 5 × 2 + 1 + 1. */
const VERDICTS: FreshnessVerdict[] = [
  { validThrough: null, verdict: 'live' },
  { validThrough: '2027-01-31T00:00:00.000Z', verdict: 'live' },
  ...EXPIRED_REASONS.flatMap((reason) =>
    [null, '2026-11-30T00:00:00.000Z'].map(
      (validThrough): FreshnessVerdict => ({
        reason,
        validThrough,
        verdict: 'expired',
      }),
    ),
  ),
  { verdict: 'blocked' },
  { verdict: 'failed' },
];

const STATES: PostingCheckState[] = (['live', 'unverifiable'] as const).flatMap(
  (status) =>
    [0, 1, 2, 3].map((failures) => ({ check_failures: failures, status })),
);

describe('applyVerdict, for every state of a posting and every verdict', () => {
  const each = (
    rule: (
      state: PostingCheckState,
      verdict: FreshnessVerdict,
      update: ReturnType<typeof applyVerdict>,
    ) => boolean,
  ) => {
    for (const state of STATES) {
      for (const verdict of VERDICTS) {
        if (!rule(state, verdict, applyVerdict(state, verdict))) {
          throw new Error(
            `${JSON.stringify(state)} ${JSON.stringify(verdict)}`,
          );
        }
      }
    }
  };

  it('stores a status and a reason the database accepts', () => {
    each(
      (_state, _verdict, update) =>
        POSTING_STATUSES.includes(update.status) &&
        (update.expired_reason === null ||
          EXPIRED_REASONS.includes(update.expired_reason)) &&
        Number.isInteger(update.check_failures) &&
        update.check_failures >= 0,
    );
  });

  it('gives a reason exactly when the posting is expired', () => {
    each(
      (_state, _verdict, update) =>
        (update.status === 'expired') === (update.expired_reason !== null),
    );
  });

  it('counts only failures in a row: any other verdict starts again from zero', () => {
    each((state, verdict, update) =>
      verdict.verdict === 'failed'
        ? update.check_failures === state.check_failures + 1
        : update.check_failures === 0,
    );
  });

  it('expires an unreachable posting at the second failure, and keeps its status until then', () => {
    each((state, verdict, update) => {
      if (verdict.verdict !== 'failed') return true;
      return state.check_failures + 1 >= MAX_CHECK_FAILURES
        ? update.status === 'expired' && update.expired_reason === 'unreachable'
        : update.status === state.status;
    });
  });

  it('never calls "live" a page it could not read', () => {
    each(
      (state, verdict, update) =>
        update.status !== 'live' ||
        verdict.verdict === 'live' ||
        (verdict.verdict === 'failed' && state.status === 'live'),
    );
  });
});

describe('classifyPage, for every HTTP status from 100 to 999', () => {
  const pages = {
    closed: '<p>Cette offre est pourvue.</p>',
    empty: '',
    open: '<h1>Développeur React Native</h1>',
    past: '<script type="application/ld+json">{"@type":"JobPosting","validThrough":"2026-01-01"}</script>',
  };

  it('answers from the status alone outside 2xx, and never throws', () => {
    for (let status = 100; status <= 999; status += 1) {
      for (const html of Object.values(pages)) {
        const { verdict } = classifyPage({
          finalUrl: 'https://jobs.example/alpha/react-native',
          html,
          now: NOW,
          requestedUrl: 'https://jobs.example/alpha/react-native',
          status,
        });
        const expected =
          status === 404 || status === 410
            ? ['expired']
            : [401, 403, 407, 429, 451, 999].includes(status)
              ? ['blocked']
              : status < 200 || status >= 300
                ? ['failed']
                : ['live', 'expired'];
        if (!expected.includes(verdict))
          throw new Error(`${status}: ${verdict}`);
      }
    }
  });

  it('only calls a 2xx page expired for a reason it read on the page', () => {
    for (let status = 200; status < 300; status += 1) {
      const verdicts = Object.fromEntries(
        Object.entries(pages).map(([name, html]) => [
          name,
          classifyPage({
            finalUrl: 'https://jobs.example/alpha/react-native',
            html,
            now: NOW,
            requestedUrl: 'https://jobs.example/alpha/react-native',
            status,
          }),
        ]),
      );
      expect(verdicts.open.verdict).toBe('live');
      expect(verdicts.empty.verdict).toBe('live');
      expect(verdicts.closed).toMatchObject({ reason: 'filled' });
      expect(verdicts.past).toMatchObject({ reason: 'valid_through' });
    }
  });
});

describe('"LinkedIn is never fetched" (freshness.ts:43)', () => {
  const linkedinHosts = fc
    .tuple(
      fc.constantFrom('', 'www.', 'fr.', 'uk.', 'WWW.', 'a.b.'),
      fc.constantFrom('linkedin.com', 'LinkedIn.com', 'LINKEDIN.COM'),
      fc.constantFrom('', ':443', ':8443'),
      fc.constantFrom('https', 'http'),
      fc.webPath(),
    )
    .map(
      ([sub, host, port, scheme, path]) =>
        `${scheme}://${sub}${host}${port}${path}`,
    );

  it('recognises LinkedIn under any subdomain, case, port and path (1,000 runs)', () => {
    fc.assert(
      fc.property(linkedinHosts, (url) => isLinkedinUrl(url)),
      { numRuns: 1000, seed: 20261225 },
    );
  });

  it('does not take a look-alike for LinkedIn', () => {
    for (const url of [
      'https://notlinkedin.com/jobs/1',
      'https://linkedin.com.example/jobs/1',
      'https://example.com/linkedin.com/jobs/1',
      'https://example.com/?u=https://www.linkedin.com/jobs/1',
    ]) {
      expect(isLinkedinUrl(url)).toBe(false);
    }
  });

  it('never opens a LinkedIn page, also when another site redirects to it', async () => {
    const fetchImpl = jest.fn(
      async () =>
        new Response(null, {
          headers: { location: 'https://www.linkedin.com/jobs/view/1' },
          status: 302,
        }),
    ) as unknown as typeof fetch & jest.Mock;
    const verdict = await fetchPosting('https://lnkd.example/abc', NOW, {
      fetchImpl,
    });
    expect(verdict).toEqual({ verdict: 'blocked' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  /**
   * REFUTED: a host can be written with the root dot ("linkedin.com."),
   * which names the same site. `isLinkedinUrl` compares the host as typed.
   * Reachable by a posting URL written that way (the Monday task or the
   * posting form). Impact: HQ fetches a LinkedIn page, which its terms
   * forbid and this file promises never to do.
   */
  it.failing(
    'never opens LinkedIn written with the root dot of a full domain name',
    async () => {
      const url = 'https://www.linkedin.com./jobs/view/1';
      const fetchImpl = jest.fn(
        async () => new Response('', { status: 200 }),
      ) as unknown as typeof fetch & jest.Mock;

      expect(isLinkedinUrl(url)).toBe(true);
      await fetchPosting(url, NOW, { fetchImpl });
      expect(fetchImpl).not.toHaveBeenCalled();
    },
  );
});

describe('"only public web pages are visited" (freshness-runner.ts:85-88)', () => {
  const octet = fc.nat({ max: 255 });
  /** One IPv4 address in the spellings a URL accepts. */
  const ipv4 = fc
    .tuple(octet, octet, octet, octet, fc.nat({ max: 3 }))
    .map(([a, b, c, d, form]) => {
      const hex = (value: number) => `0x${value.toString(16)}`;
      return [
        `${a}.${b}.${c}.${d}`,
        `${hex(a)}.${hex(b)}.${hex(c)}.${hex(d)}`,
        String(((a << 24) | (b << 16) | (c << 8) | d) >>> 0),
        `0${a.toString(8)}.${b}.${c}.${d}`,
      ][form];
    });

  it('refuses every IPv4 address, in decimal, hexadecimal, octal or as one number (2,000 runs)', () => {
    fc.assert(
      fc.property(
        ipv4,
        fc.constantFrom('http', 'https'),
        (host, scheme) => !isPublicHttpUrl(`${scheme}://${host}/jobs/1`),
      ),
      { numRuns: 2000, seed: 20261225 },
    );
  });

  it('refuses every IPv6 address (500 runs)', () => {
    fc.assert(
      fc.property(fc.ipV6(), (host) => !isPublicHttpUrl(`http://[${host}]/x`)),
      { numRuns: 500, seed: 20261225 },
    );
  });

  it('refuses anything that is not http or https (500 runs)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('file', 'ftp', 'gopher', 'data', 'javascript', 'ws'),
        fc.domain(),
        (scheme, host) => !isPublicHttpUrl(`${scheme}://${host}/x`),
      ),
      { numRuns: 500, seed: 20261225 },
    );
  });

  /**
   * REFUTED: same root dot. "localhost." is localhost, and it passes the
   * test on names without a dot. A second hole stays open whatever the
   * spelling: a public name whose DNS record points at a private address
   * passes too, since only the name is read, never the address it resolves
   * to. Not tested here (it needs the network).
   * Reachable by a posting URL (the Monday task or the posting form).
   * Impact: the daily check sends one GET to a host of the private network
   * and stores "live" or "expired" for it; the body never comes back.
   */
  it.failing(
    'refuses a local name written with the root dot of a full domain name',
    () => {
      for (const url of [
        'http://localhost./admin',
        'http://printer.local./x',
        'http://db.internal./x',
      ]) {
        expect(isPublicHttpUrl(url)).toBe(false);
      }
    },
  );
});
