/** @jest-environment node */
import type { NextApiRequest, NextApiResponse } from 'next';
import act from '../../pages/api/hq/businesses/act';
import deleteLead from '../../pages/api/hq/delete-lead';
import followup from '../../pages/api/hq/followup';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * The three HQ routes that answer a form with a redirect to `returnTo`.
 * Each says "Only HQ pages, so the redirect can't be pointed somewhere
 * else". Checked on the answer itself: the `Location` header, read the way
 * a browser reads it.
 */
jest.mock('./require-owner', () => ({
  getOwner: async () => ({ id: 'owner' }),
}));
jest.mock('./supabase', () => ({
  getHqAdmin: () => {
    throw new Error('no database in this spec');
  },
}));

type Handler = (req: NextApiRequest, res: NextApiResponse) => unknown;

/** Posts a form no route can act on, so each answers by going back. */
async function locationOf(
  handler: Handler,
  returnTo: unknown,
): Promise<string> {
  let location = '';
  const res = {
    end: () => res,
    redirect: (_status: number, url: string) => {
      location = url;
      return res;
    },
    setHeader: () => res,
    status: () => res,
  };
  await handler(
    {
      body: { intent: 'nothing', returnTo },
      headers: {},
      method: 'POST',
    } as unknown as NextApiRequest,
    res as unknown as NextApiResponse,
  );
  return location;
}

const SITE = 'https://weshipit.today';
const ROUTES: [string, Handler, string][] = [
  ['businesses/act', act, '/hq/businesses'],
  ['delete-lead', deleteLead, '/hq'],
  ['followup', followup, '/hq'],
];

/** Every sequence of 0 to `max` pieces. */
function* sequences(pieces: readonly string[], max: number): Generator<string> {
  yield '';
  if (max === 0) return;
  for (const rest of sequences(pieces, max - 1)) {
    for (const piece of pieces) yield piece + rest;
  }
}

/**
 * What an address can be bent with: separators, dot segments in three
 * spellings, a host, a query. 11 pieces, up to 4 in a row, after 4 starts
 * that pass the first look: 64,420 addresses per route. A grid, not every
 * string.
 */
const PIECES = [
  '/',
  '\\',
  '..',
  '.',
  '%2e%2e',
  '%2f',
  'evil.example',
  '?',
  '#',
  '@',
  ':',
];
const STARTS = ['/hq', '/hq/', '/hq/businesses', '/hq/businesses/'];
const BENT = STARTS.flatMap((start) =>
  [...sequences(PIECES, 4)].map((tail) => start + tail),
);

describe.each(ROUTES)('the redirect of /api/hq/%s', (_name, handler, home) => {
  /**
   * Was refuted until the fix that came right after this spec: the address
   * was checked as typed, then sent back as `new URL()` rewrites it, and
   * "/hq/../..//evil.example" is rewritten to "//evil.example", which a
   * browser reads as another site. See docs/invariants.md.
   */
  it('stays on this site, under /hq, for 64,420 bent addresses', async () => {
    expect(BENT).toHaveLength(4 * 16_105);
    for (const returnTo of BENT) {
      const location = await locationOf(handler, returnTo);
      const seen = new URL(location, `${SITE}/api/hq/x`);
      if (seen.origin !== SITE || !/^\/hq(\/|$)/.test(seen.pathname)) {
        throw new Error(`${JSON.stringify(returnTo)} → Location: ${location}`);
      }
    }
  });

  it('minimal case: dot segments that climb out, then a host', async () => {
    const location = await locationOf(
      handler,
      `${home}/../../..//evil.example`,
    );
    expect(new URL(location, `${SITE}/api/hq/x`).origin).toBe(SITE);
  });

  it('goes home for anything that is not an HQ page', async () => {
    for (const returnTo of [
      undefined,
      null,
      7,
      ['/hq'],
      '',
      'https://evil.example/hq',
      '//evil.example/hq',
      '/hqx',
      '/api/hq',
      'hq',
      '\\hq',
      ' /hq',
    ]) {
      const location = await locationOf(handler, returnTo);
      expect(new URL(location, SITE).pathname.startsWith(home)).toBe(true);
      expect(new URL(location, SITE).origin).toBe(SITE);
    }
  });

  it('keeps an HQ page and its filters as they are', async () => {
    for (const returnTo of [
      home,
      `${home}/`,
      `${home}?status=new&q=a%20b`,
      `${home}/0b1c/edit?tab=2`,
    ]) {
      const seen = new URL(await locationOf(handler, returnTo), SITE);
      const asked = new URL(returnTo, SITE);
      expect(seen.pathname).toBe(asked.pathname);
      for (const [key, value] of asked.searchParams) {
        expect(seen.searchParams.get(key)).toBe(value);
      }
      expect(seen.searchParams.get('error')).toBeTruthy();
    }
  });
});
