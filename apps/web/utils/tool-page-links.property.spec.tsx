import fc from 'fast-check';
import { renderToStaticMarkup } from 'react-dom/server';

// The whole design system does not load in Jest (ESM-only icons): take
// the real components the page uses, one file each.
jest.mock('@weshipit/ui', () => ({
  ...jest.requireActual('@weshipit/ui/badge-list/badge-list'),
  ...jest.requireActual('@weshipit/ui/button/button'),
  ...jest.requireActual('@weshipit/ui/not-found/not-found'),
  ...jest.requireActual('@weshipit/ui/prose/prose'),
  ...jest.requireActual('@weshipit/ui/surface/surface'),
  ...jest.requireActual('@weshipit/ui/text/text'),
  ...jest.requireActual('@weshipit/ui/tool-list/company-logo'),
  ...jest.requireActual('@weshipit/ui/tool-list/tool-list'),
  ...jest.requireActual('@weshipit/ui/tool-list/tool-type-badge'),
}));
// The page is tested alone: no site chrome, no <head>, raw markdown.
jest.mock('../components/layout', () => ({
  Layout: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('next/head', () => ({ __esModule: true, default: () => null }));
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => <>{children}</>,
}));

// eslint-disable-next-line import/first
import { ReactNativeSlugPage } from '../pages/react-native-tools/[slug]';

/** Airtable gives no field, or an empty one, for a tool without the link. */
const optionalUrl = (url: string) => fc.constantFrom(undefined, '', url);

describe('e68d055e: a tool page links only to the places the tool has', () => {
  it('e68d055e: GitHub and Twitter buttons exist exactly when their URL is set, and no link is empty', () => {
    fc.assert(
      fc.property(
        optionalUrl('https://github.com/example/tool'),
        optionalUrl('https://twitter.com/example'),
        (githubUrl, twitterUrl) => {
          const html = renderToStaticMarkup(
            <ReactNativeSlugPage
              breadcrumbSchema={{}}
              hasAlternatives={false}
              recommendedRecords={[]}
              record={{
                description: 'A tool.',
                github_url: githubUrl,
                id: 'recExample00000001',
                name: 'Example',
                slug: 'example',
                twitter_url: twitterUrl,
                type: ['Analytics'],
                website_url: 'https://example.com/',
              }}
              seoDescription="A tool."
              seoTitle="Example"
              softwareAppSchema={{}}
            />,
          );
          const root = document.createElement('div');
          root.innerHTML = html;
          const links = [...root.querySelectorAll('a')].map((link) => ({
            href: link.getAttribute('href'),
            text: link.textContent,
          }));
          const hrefOf = (text: string) =>
            links.filter((link) => link.text === text).map((l) => l.href);

          expect(hrefOf('Visit website')).toEqual(['https://example.com/']);
          expect(hrefOf('Visit Github')).toEqual(githubUrl ? [githubUrl] : []);
          expect(hrefOf('Visit Twitter')).toEqual(
            twitterUrl ? [twitterUrl] : [],
          );
          for (const link of links) expect(link.href).toBeTruthy();
        },
      ),
    );
  });
});
