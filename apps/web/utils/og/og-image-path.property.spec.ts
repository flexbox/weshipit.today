import fc from 'fast-check';
import {
  buildOgImagePath,
  buildPodcastOgImagePath,
  OG_IMAGE_VERSION,
} from './og-image-path';

/** Unicode plus every character that means something in a query string. */
const text = fc.oneof(
  fc.string({ maxLength: 60, unit: 'grapheme' }),
  fc
    .array(
      fc.constantFrom(
        '&',
        '?',
        '#',
        '=',
        '+',
        '%',
        ' ',
        '/',
        'é',
        '🚀',
        '%20',
        'a',
      ),
      {
        maxLength: 12,
      },
    )
    .map((parts) => parts.join('')),
);
const optional = fc.option(text, { nil: undefined });

function parse(path: string, route: string) {
  expect(path.startsWith(`${route}?`)).toBe(true);
  expect(path).not.toContain('#');
  return new URLSearchParams(path.slice(route.length + 1));
}

describe('OG image paths (3a90cb68)', () => {
  it('3a90cb68: buildOgImagePath round-trips every non-empty field through URLSearchParams and always adds v', () => {
    fc.assert(
      fc.property(
        fc.record({
          kicker: optional,
          lang: fc.constantFrom<'en' | 'fr' | undefined>('en', 'fr', undefined),
          path: optional,
          subline: optional,
          title: text,
        }),
        (options) => {
          const params = parse(buildOgImagePath(options), '/api/og');
          for (const key of [
            'kicker',
            'lang',
            'path',
            'subline',
            'title',
          ] as const) {
            const value = options[key];
            expect(params.get(key)).toBe(value ? value : null);
          }
          expect(params.getAll('v')).toEqual([OG_IMAGE_VERSION]);
          // No stray keys: only the given fields and v.
          for (const key of params.keys())
            expect([
              'kicker',
              'lang',
              'path',
              'subline',
              'title',
              'v',
            ]).toContain(key);
        },
      ),
      {
        examples: [
          // The bug: encodeURI kept & and ?, so this title broke the query.
          [
            {
              kicker: undefined,
              lang: 'en',
              path: '/',
              subline: undefined,
              title: 'Q&A: why? #1 = best',
            },
          ],
        ],
      },
    );
  });

  it('3a90cb68: buildPodcastOgImagePath round-trips guest, title, episode and type', () => {
    fc.assert(
      fc.property(
        text,
        text,
        fc.integer({ max: 10_000, min: 0 }),
        fc.constantFrom<'podcast' | 'transcript'>('podcast', 'transcript'),
        (guest, title, episode, type) => {
          const params = parse(
            buildPodcastOgImagePath({ episode, guest, title, type }),
            '/api/podcast-og',
          );
          expect(params.get('guest')).toBe(guest || null);
          expect(params.get('title')).toBe(title || null);
          expect(params.get('episode')).toBe(String(episode));
          expect(params.get('type')).toBe(type);
          expect(params.get('v')).toBe(OG_IMAGE_VERSION);
        },
      ),
      { examples: [['Jane & John', 'React Native? Yes!', 42, 'transcript']] },
    );
  });
});
