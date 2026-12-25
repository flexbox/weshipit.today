import fc from 'fast-check';
import { renderToStaticMarkup } from 'react-dom/server';

// The whole design system does not load in Jest (ESM-only icons): take
// the real components these two files use, one file each.
jest.mock('@weshipit/ui', () => ({
  ...jest.requireActual('@weshipit/ui/button/brand-icons'),
  ...jest.requireActual('@weshipit/ui/button/button'),
  ...jest.requireActual('@weshipit/ui/hyperlink/hyperlink'),
  ...jest.requireActual('@weshipit/ui/surface/surface'),
  ...jest.requireActual('@weshipit/ui/text/text'),
}));

// eslint-disable-next-line import/first
import type { PodcastEpisode } from '../fixtures/podcast-episodes.fixture';
// eslint-disable-next-line import/first
import { PodcastEpisodeCard } from './podcast-episode-card';
// eslint-disable-next-line import/first
import { TranscriptEntry } from './transcript-entry';

/** The href of every link in the markup, in document order. */
function hrefs(html: string): string[] {
  const root = document.createElement('div');
  root.innerHTML = html;
  return [...root.querySelectorAll('a')].map(
    (link) => link.getAttribute('href') ?? '',
  );
}

const episodeId = fc.stringMatching(/^[A-Za-z0-9]{22}$/);
const spotifyUrl = episodeId.map(
  (id) => `https://open.spotify.com/episode/${id}`,
);
const appleUrl = fc
  .integer({ max: 9_999_999_999, min: 1_000_000_000 })
  .map((id) => `https://podcasts.apple.com/fr/podcast/id1790867559?i=${id}`);
/** An episode not yet on a platform has an empty URL there. */
const orMissing = (url: fc.Arbitrary<string>) => fc.oneof(fc.constant(''), url);

const episodeArb: fc.Arbitrary<PodcastEpisode> = fc.record({
  apple_podcast_url: orMissing(appleUrl),
  description_short: fc.constant('A short description.'),
  guests: fc.constant(['Ada Example']),
  hosts: fc.constant(['Host Example']),
  name: fc.constant('Example Co'),
  number: fc.integer({ max: 99, min: 1 }),
  slug: fc.stringMatching(/^[a-z]{3,12}$/),
  spotify_url: orMissing(spotifyUrl),
  title: fc.constant('An episode'),
  youtube_embed_id: fc.constant('abcdefghijk'),
});

describe('5a6287ad: podcast links exist only when the episode has a URL', () => {
  // 78c62e01: the platform buttons are real links (`as="a"`), not buttons
  // with an href that goes nowhere.
  it('5a6287ad, 78c62e01: the card links to its page, then to exactly the platforms that have a URL', () => {
    fc.assert(
      fc.property(episodeArb, (episode) => {
        const html = renderToStaticMarkup(
          <PodcastEpisodeCard episode={episode} />,
        );
        const platforms = [
          episode.spotify_url,
          episode.apple_podcast_url,
        ].filter(Boolean);
        expect(hrefs(html)).toEqual([`/podcast/${episode.slug}`, ...platforms]);
        expect(html.includes('Spotify')).toBe(episode.spotify_url !== '');
        expect(html.includes('Apple Podcast')).toBe(
          episode.apple_podcast_url !== '',
        );
      }),
      { numRuns: 40 },
    );
  });

  it('5a6287ad: a timecode links to Spotify at that second, or is plain text without a Spotify URL', () => {
    fc.assert(
      fc.property(
        fc.option(orMissing(spotifyUrl), { nil: undefined }),
        fc.option(fc.stringMatching(/^[a-z0-9]{4,12}$/), { nil: undefined }),
        fc.option(fc.integer({ max: 3, min: 0 }), { nil: undefined }),
        fc.integer({ max: 59, min: 0 }),
        fc.integer({ max: 59, min: 0 }),
        (base, shareId, hours, minutes, seconds) => {
          const url = base && shareId ? `${base}?si=${shareId}` : base;
          const two = (n: number) => String(n).padStart(2, '0');
          const time =
            hours === undefined
              ? `${two(minutes)}:${two(seconds)}`
              : `${two(hours)}:${two(minutes)}:${two(seconds)}`;
          const html = renderToStaticMarkup(
            <TranscriptEntry
              entry={{ speaker: 'Ada', text: 'Hello.', time }}
              spotify_url={url}
            />,
          );
          const links = hrefs(html);
          expect(html).toContain(time);
          expect(html).not.toContain('undefined');
          if (!url) {
            expect(links).toEqual([]);
            return;
          }
          expect(links).toHaveLength(1);
          const link = new URL(links[0]);
          expect(`${link.origin}${link.pathname}`).toBe(base);
          expect(link.searchParams.get('t')).toBe(
            String((hours ?? 0) * 3600 + minutes * 60 + seconds),
          );
          expect(link.searchParams.get('si')).toBe(shareId ?? null);
        },
      ),
      { numRuns: 60 },
    );
  });
});
