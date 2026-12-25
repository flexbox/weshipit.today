import fc from 'fast-check';
import { renderToStaticMarkup } from 'react-dom/server';

const mockRouter = { asPath: '/', pathname: '/' };
jest.mock('next/router', () => ({ useRouter: () => mockRouter }));
const mockSeo = jest.fn();
jest.mock('next-seo', () => ({
  NextSeo: (props: unknown) => {
    mockSeo(props);
    return null;
  },
}));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));

// eslint-disable-next-line import/first
import { NextHead } from './next-head';
// eslint-disable-next-line import/first
import { resolvePageSeo, SITE_URL } from '../utils/seo/metadata';

const BASE_URL = 'https://weshipit.today';

/** A route: its pattern (what router.pathname gives) and a real path. */
const segment = fc.oneof(
  fc.stringMatching(/^[a-z0-9-]{1,12}$/).map((s) => ({ pattern: s, real: s })),
  fc
    .tuple(
      fc.constantFrom('slug', 'id', 'episode'),
      fc.stringMatching(/^[a-zA-Z0-9-]{1,12}$/),
    )
    .map(([name, value]) => ({ pattern: `[${name}]`, real: value })),
);
const route = fc.array(segment, { maxLength: 4 }).map((segments) => ({
  path: `/${segments.map((s) => s.real).join('/')}`,
  pattern: `/${segments.map((s) => s.pattern).join('/')}`,
}));
const query = fc.option(
  fc
    .dictionary(
      fc.stringMatching(/^[a-z_]{1,10}$/),
      fc.string({ maxLength: 10 }),
      { maxKeys: 3 },
    )
    .map((d) => `?${new URLSearchParams(d)}`),
  { nil: '' },
);
const hash = fc.option(fc.stringMatching(/^#[a-z-]{0,10}$/), { nil: '' });

function canonicalFor(asPath: string, pathname: string): string {
  mockRouter.asPath = asPath;
  mockRouter.pathname = pathname;
  mockSeo.mockClear();
  renderToStaticMarkup(
    <NextHead seoTitle="Title" seoDescription="Description" />,
  );
  const props = mockSeo.mock.calls[0][0] as {
    canonical: string;
    openGraph: { url: string };
  };
  expect(props.openGraph.url).toBe(props.canonical);
  return props.canonical;
}

describe('NextHead canonical URL (42605acb, d0bb9ae6)', () => {
  it('42605acb: canonical is BASE_URL + the real path, never the route pattern, query or hash', () => {
    fc.assert(
      fc.property(route, query, hash, ({ path, pattern }, q, h) => {
        const canonical = canonicalFor(`${path}${q}${h}`, pattern);
        expect(canonical).toBe(`${BASE_URL}${path === '/' ? '' : path}`);
        expect(canonical).not.toMatch(/[?#[\]]/);
      }),
      {
        examples: [
          // The bug: router.pathname gave /plan/[slug].
          [
            { path: '/plan/2026-W42', pattern: '/plan/[slug]' },
            '?utm_source=x',
            '#faq',
          ],
        ],
      },
    );
  });

  it('d0bb9ae6: canonical starts with BASE_URL, has no double slash, root has no trailing slash, and distinct paths stay distinct', () => {
    fc.assert(
      fc.property(
        route,
        route,
        query,
        ({ path: a, pattern: pa }, { path: b, pattern: pb }, q) => {
          const ca = canonicalFor(`${a}${q}`, pa);
          const cb = canonicalFor(b, pb);
          for (const c of [ca, cb]) {
            expect(c.startsWith(BASE_URL)).toBe(true);
            expect(c.slice('https://'.length)).not.toContain('//');
            expect(c.endsWith('/')).toBe(false);
          }
          expect(canonicalFor('/', '/')).toBe(BASE_URL);
          if (a !== b) expect(ca).not.toBe(cb);
        },
      ),
      {
        // The bug: every page had https://weshipit.today as canonical.
        examples: [
          [
            { path: '/pricing', pattern: '/pricing' },
            { path: '/podcast', pattern: '/podcast' },
            '',
          ],
        ],
      },
    );
  });
});

describe('NextHead head tags (9103579b)', () => {
  // next/head and next-seo are mocked to render nothing here, so whatever
  // is left in the markup is a tag NextHead wrote outside <Head>. React 19
  // hoists such a tag itself, next/head then removes it on navigation, and
  // the page crashes when it unmounts.
  it('9103579b: NextHead writes no tag outside <Head>, whatever its props', () => {
    fc.assert(
      fc.property(
        route,
        fc.record(
          {
            locale: fc.constantFrom('en_US', 'fr_FR'),
            noindex: fc.boolean(),
            ogImageAlt: fc.string({ maxLength: 20 }),
            ogImageKicker: fc.string({ maxLength: 20 }),
            ogImagePodcast: fc.record({
              episode: fc.integer({ max: 99, min: 1 }),
              guest: fc.string({ maxLength: 20, minLength: 1 }),
              title: fc.string({ maxLength: 20, minLength: 1 }),
              type: fc.constantFrom('podcast' as const, 'transcript' as const),
            }),
            ogImageSubline: fc.string({ maxLength: 20 }),
            ogImageTitle: fc.string({ maxLength: 20 }),
          },
          { requiredKeys: [] },
        ),
        fc.string({ maxLength: 40, minLength: 1 }),
        ({ path, pattern }, props, title) => {
          mockRouter.asPath = path;
          mockRouter.pathname = pattern;
          expect(
            renderToStaticMarkup(
              <NextHead
                {...props}
                seoDescription="Description"
                seoTitle={title}
              />,
            ),
          ).toBe('');
        },
      ),
      { numRuns: 50 },
    );
  });
});

describe('resolvePageSeo canonical (App Router twin of NextHead)', () => {
  // Proof: absolute(path) is SITE_URL + path, with '/' mapped to ''. For a
  // path made of '/'-joined non-empty segments with no '?', '#' or '//',
  // the result has none either, and different paths stay different
  // because concatenation with a fixed prefix is injective.
  it('canonical is SITE_URL + path, root without trailing slash, injective', () => {
    fc.assert(
      fc.property(route, route, ({ path: a }, { path: b }) => {
        const ca = resolvePageSeo({
          path: a,
          seoDescription: 'd',
          seoTitle: 't',
        }).canonicalUrl;
        const cb = resolvePageSeo({
          path: b,
          seoDescription: 'd',
          seoTitle: 't',
        }).canonicalUrl;
        expect(ca).toBe(`${SITE_URL}${a === '/' ? '' : a}`);
        expect(ca.endsWith('/')).toBe(false);
        if (a !== b) expect(ca).not.toBe(cb);
      }),
    );
  });

  // The og:image of every page carries its path, so two pages never share
  // a cached social image.
  it('og:image is absolute and its path param is the page path', () => {
    fc.assert(
      fc.property(
        route,
        fc.string({ maxLength: 40, minLength: 1 }),
        ({ path }, title) => {
          const { ogImageUrl } = resolvePageSeo({
            path,
            seoDescription: 'd',
            seoTitle: title,
          });
          const url = new URL(ogImageUrl);
          expect(url.origin).toBe(SITE_URL);
          expect(url.searchParams.get('path')).toBe(path);
          expect(url.searchParams.get('title')).toBe(title);
        },
      ),
    );
  });
});
