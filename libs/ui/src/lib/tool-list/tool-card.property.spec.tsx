import { readFileSync } from 'fs';
import { join } from 'path';
import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';

import { ToolCard } from './tool-card';
import { RecordProps } from './record-types';
import { TOOLS_SITE_URL, toolHref, toolPageUrl } from './tool-urls';
import { apiListFixture } from './tool-list.fixture';

// react-markdown is ESM-only and Jest runs CommonJS: render the raw text.
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => children,
}));

const slugArb = fc.stringMatching(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const airtableIdArb = fc.stringMatching(/^rec[A-Za-z0-9]{14}$/);

const recordArb: fc.Arbitrary<RecordProps> = fc.record({
  id: airtableIdArb,
  name: fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ]{0,20}$/),
  slug: slugArb,
  website_url: fc.webUrl(),
  type: fc.constant(['Analytics']),
});

// The record that shipped the bug: an Airtable id next to the slug.
const bugExample: RecordProps = {
  id: 'recSeGmEnT0000001',
  name: 'Segment',
  slug: 'segment',
  website_url: 'https://segment.com/',
  type: ['Analytics'],
};

describe('cf965a50: tool links carry only the slug', () => {
  afterEach(cleanup);

  it('cf965a50: toolHref query is exactly { slug }, never id', () => {
    fc.assert(
      fc.property(slugArb, (slug) => {
        const href = toolHref(slug);
        expect(href.pathname).toBe('/react-native-tools/[slug]');
        expect(Object.keys(href.query)).toEqual(['slug']);
        expect(href.query.slug).toBe(slug);
      }),
    );
  });

  it('cf965a50: the rendered card link has slug as its only param, never id', () => {
    fc.assert(
      fc.property(recordArb, (record) => {
        const { container, unmount } = render(<ToolCard {...record} />);
        const href = container.querySelector('a')?.getAttribute('href');
        unmount();
        // Without a mounted router next/link does not interpolate [slug], so
        // the href is the route template plus its query: check that query.
        const url = new URL(href ?? '', 'https://weshipit.today');
        expect(url.pathname).toBe('/react-native-tools/[slug]');
        expect([...url.searchParams.keys()]).toEqual(['slug']);
        expect(url.searchParams.get('slug')).toBe(record.slug);
        expect(href).not.toContain(record.id);
      }),
      { examples: [[bugExample]], numRuns: 50 },
    );
  });

  it('cf965a50: the on-site tool URL is absolute and ends with the slug', () => {
    fc.assert(
      fc.property(slugArb, fc.webUrl(), (slug, websiteUrl) => {
        const url = toolPageUrl(slug);
        expect(url).toBe(`https://weshipit.today/react-native-tools/${slug}`);
        expect(new URL(url).pathname).toBe(`/react-native-tools/${slug}`);
        expect(url.startsWith(TOOLS_SITE_URL + '/')).toBe(true);
        // Never the vendor site.
        expect(url).not.toBe(websiteUrl);
      }),
      { examples: [['segment', 'https://segment.com/']] },
    );
  });

  // The ItemList schema is built in apps/web (outside this lib). Guard its
  // shape by reading the page: each item url must be the on-site tool URL,
  // never record.website_url.
  it('cf965a50: the ItemList schema item url is the on-site tool page', () => {
    const page = readFileSync(
      join(
        __dirname,
        '../../../../../apps/web/pages/react-native-tools/index.tsx',
      ),
      'utf8',
    );
    // The records.map(...) callback that builds each ListItem.
    const itemList = page.match(/itemListElement:[\s\S]*?\}\)\)/)?.[0] ?? '';
    expect(itemList).not.toBe('');
    expect(itemList).toContain(
      'url: `https://weshipit.today/react-native-tools/${record.slug}`',
    );
    expect(itemList).not.toContain('website_url');
  });
});

describe('tool-list fixture invariants', () => {
  // Proof: a slug is the [slug] route param and the React key of a card, so
  // two records with one slug would be one page. Exhaustive over the fixture.
  it('every fixture slug is unique, kebab-case, and gives a distinct tool URL', () => {
    const slugs = apiListFixture.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    const urls = slugs.map(toolPageUrl);
    expect(new Set(urls).size).toBe(urls.length);
  });

  // Proof: toolPageUrl is `${prefix}/${slug}` with a fixed prefix, so the
  // map slug -> url is injective (strip the fixed prefix to get the slug back).
  it('toolPageUrl is injective and its last path segment round-trips to the slug', () => {
    fc.assert(
      fc.property(slugArb, slugArb, (a, b) => {
        expect(toolPageUrl(a) === toolPageUrl(b)).toBe(a === b);
        expect(toolPageUrl(a).slice(TOOLS_SITE_URL.length + 1)).toBe(a);
      }),
    );
  });
});
