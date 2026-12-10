import fc from 'fast-check';

import { slotsParam, trickyText } from './arbitraries';
import { fromSearchParams } from './grid-state';
import {
  blueskyPost,
  linkedInPost,
  nineShareCopy,
  PUBLIC_URL,
  type ShareCopy,
  xPost,
  yearsShareCopy,
} from './share-text';
import { toTileView } from './tile-view';
import { fromYearsParams, yearOf } from './year-state';

// X counts every link as 23 characters and appends the `url` param after a
// space; Bluesky counts code points up to 300.
const xLength = (text: string) =>
  text.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;

const gridUrl = fc.webUrl({ withQueryParameters: true });

const nineCopy = fc
  .tuple(slotsParam, trickyText)
  .map(([f, n]) => nineShareCopy(fromSearchParams({ f, n })));

const picksParam = fc
  .array(
    fc.oneof(
      fc.constantFrom('react', 'expo', 'rails', '_', 'typescript'),
      trickyText.map((name) => `~${name}`),
    ),
    { maxLength: 60 },
  )
  .map((tokens) => tokens.join(','));

const yearsInput = fc.tuple(
  fc.integer({ max: 2026, min: 1975 }).map(String),
  picksParam,
);

const anyCopy: fc.Arbitrary<ShareCopy> = fc.oneof(
  nineCopy,
  yearsInput.map(([s, p]) => yearsShareCopy(fromYearsParams({ p, s }, 2026))),
);

describe('share-text invariants', () => {
  // Proof: xPost returns the first candidate whose X length plus the appended
  // link (1 + 23) is <= 280, or else the bare cta. The cta is built from
  // constants ("Which 9 shaped you? Build your grid: <url>" is 61 weighted
  // chars, the years one is similar), so it fits too. Either branch fits.
  it('every X post fits in 280 weighted characters with the grid link appended', () => {
    fc.assert(
      fc.property(anyCopy, gridUrl, (copy, url) => {
        const post = xPost(copy, url);
        expect(xLength(post.text) + 1 + 23).toBeLessThanOrEqual(280);
        expect(post.url).toBe(url);
        expect(post.text).toContain(PUBLIC_URL);
      }),
    );
  });

  // Proof: same shape as X: the first candidate under 300 code points, else
  // the constant cta (under 70 code points).
  it('every Bluesky post fits in 300 code points', () => {
    fc.assert(
      fc.property(anyCopy, gridUrl, (copy, url) => {
        const { text } = blueskyPost(copy, url);
        expect([...text].length).toBeLessThanOrEqual(300);
        expect(text).toContain(PUBLIC_URL);
      }),
    );
  });

  // Proof: linkedInPost always joins `My grid: ${gridUrl}` and the cta with
  // PUBLIC_URL, with no length-based dropping.
  it('every LinkedIn post carries both the grid link and the site link', () => {
    fc.assert(
      fc.property(anyCopy, gridUrl, (copy, url) => {
        const { text } = linkedInPost(copy, url);
        expect(text).toContain(url);
        expect(text).toContain(PUBLIC_URL);
      }),
    );
  });

  // Proof: the list is the names of the resolvable slots in order (at most
  // 9, since decodeSlots returns 9 slots), joined by ' → '. The intro says
  // "The 9 frameworks" exactly when all 9 are filled.
  it('nine copy lists the filled slots in order', () => {
    fc.assert(
      fc.property(slotsParam, (f) => {
        const state = fromSearchParams({ f });
        const names = state.slots.flatMap((slot) =>
          slot ? [toTileView(slot)!.name] : [],
        );
        const copy = nineShareCopy(state);
        expect(copy.list).toBe(names.length ? names.join(' → ') : undefined);
        expect(copy.intro.startsWith('The 9 frameworks')).toBe(
          names.length === 9,
        );
      }),
    );
  });

  // Proof: the runs are built in one left-to-right pass over the years; a run
  // only grows by year - 1 -> year when the name repeats, so runs are
  // disjoint, increasing, and cover each picked year exactly once. Custom
  // names never hold a newline (whitespace is collapsed), so each run is one
  // line.
  it('years copy covers each picked year exactly once, in increasing order', () => {
    fc.assert(
      fc.property(yearsInput, ([s, p]) => {
        const state = fromYearsParams({ p, s }, 2026);
        const picked = state.picks.flatMap((pick, i) =>
          pick ? [yearOf(state, i)] : [],
        );
        const copy = yearsShareCopy(state);
        const covered: number[] = [];
        for (const line of copy.list?.split('\n') ?? []) {
          const match = /^(\d{4})(?:–(\d{4}))? /.exec(line);
          expect(match).not.toBeNull();
          const from = Number(match![1]);
          const to = Number(match![2] ?? match![1]);
          for (let y = from; y <= to; y += 1) covered.push(y);
        }
        expect(covered).toEqual(picked);
      }),
    );
  });
});
