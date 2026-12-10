/**
 * @jest-environment node
 */
import fc from 'fast-check';
import { NextRequest } from 'next/server';

jest.mock('@posthog/next', () => ({
  withPostHogProxy: (handler: unknown) => handler,
}));
const mockRefresh = jest.fn(() => 'hq-session');
jest.mock('./utils/hq/refresh-session', () => ({
  refreshHqSession: () => mockRefresh(),
}));

// eslint-disable-next-line import/first
import { proxy as wrapped } from './proxy';

// Without the PostHog env vars (mocked away above) proxy is handleProxy,
// which takes the request only.
const proxy = wrapped as unknown as (request: NextRequest) => unknown;

const ORIGIN = 'https://weshipit.today';
const slug = fc.stringMatching(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const params = fc.dictionary(
  fc.stringMatching(/^[a-z_]{1,8}$/),
  fc.string({ maxLength: 12 }),
  { maxKeys: 4 },
);

describe('proxy: old tool links (a30b159e)', () => {
  it('a30b159e: any /react-native-tools/:slug URL with query params redirects 301 to the same path with no search', () => {
    fc.assert(
      fc.property(
        slug,
        fc.string({ maxLength: 20 }),
        params,
        (s, id, extra) => {
          const search = new URLSearchParams({ ...extra, id });
          const request = new NextRequest(
            `${ORIGIN}/react-native-tools/${s}?${search}`,
            {},
          );
          const response = proxy(request) as Response;
          expect(response.status).toBe(301);
          const location = new URL(response.headers.get('location') ?? '');
          expect(location.pathname).toBe(`/react-native-tools/${s}`);
          expect(location.search).toBe('');
          expect(location.origin).toBe(ORIGIN);
        },
      ),
      // The duplicate Google indexed: ?id=<Airtable record id>.
      { examples: [['segment', 'rec26VdpJBnJo2tzo', {}]] },
    );
  });

  it('sends every /hq path to the session refresh, never to the redirect', () => {
    fc.assert(
      fc.property(
        fc.array(slug, { maxLength: 3 }),
        params,
        (segments, extra) => {
          mockRefresh.mockClear();
          const path = ['/hq', ...segments].join('/');
          const request = new NextRequest(
            `${ORIGIN}${path}?${new URLSearchParams(extra)}`,
            {},
          );
          expect(proxy(request)).toBe('hq-session');
          expect(mockRefresh).toHaveBeenCalledTimes(1);
        },
      ),
    );
  });
});
