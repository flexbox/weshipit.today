import fc from 'fast-check';

import { catalogId, customToken, trickyText } from './arbitraries';
import { resolvePick, sanitizeTitle } from './grid-state';
import {
  decodePicks,
  encodePicks,
  fromYearsParams,
  lastYear,
  MAX_YEARS,
  MIN_START_YEAR,
  resize,
  toYearsParams,
  type YearPick,
  type YearsState,
} from './year-state';

const parse = (query: string) =>
  Object.fromEntries(new URLSearchParams(query)) as Record<string, string>;

// `end` is "today". defaultStart(end) = end - 9 must itself be a valid start,
// which needs end >= MIN_START_YEAR + 9; the app only runs after 2025.
const end = fc.integer({ max: 2100, min: MIN_START_YEAR + 9 });

const pickToken = fc.oneof(
  fc.constant('_'),
  fc.constant(''),
  catalogId,
  customToken,
  trickyText,
);
const picksParam = fc
  .array(pickToken, { maxLength: 70 })
  .map((tokens) => tokens.join(','));

const catalogPick: fc.Arbitrary<YearPick> = fc.option(catalogId, { nil: null });

const stableTitle = fc
  .string({ maxLength: 60 })
  .map(sanitizeTitle)
  .filter((t) => sanitizeTitle(t) === t);

const yearsState = (endYear: number): fc.Arbitrary<YearsState> =>
  fc.integer({ max: endYear, min: MIN_START_YEAR }).chain((start) =>
    fc.record({
      picks: fc.array(catalogPick, { maxLength: MAX_YEARS, minLength: 1 }),
      start: fc.constant(start),
      title: stableTitle,
    }),
  );

describe('year-state invariants', () => {
  // Proof: start is rawStart only when isValidStart(rawStart, end), i.e. an
  // integer in [MIN_START_YEAR, end]; otherwise end - 9, which is in range
  // because end >= MIN_START_YEAR + 9. With picks, length =
  // min(split(',').length, 60) and split of a non-empty string has >= 1
  // part. Without picks, length = min(end - start + 1, 60) >= 1 because
  // start <= end. Each pick comes from decodeToken: null or the id of a pick
  // resolvePick accepted (re-resolvable, see grid-state proof).
  it('fromYearsParams is total: valid start, 1–60 picks, each resolvable', () => {
    fc.assert(
      fc.property(
        end,
        fc.option(fc.oneof(fc.integer().map(String), trickyText), {
          nil: undefined,
        }),
        fc.option(picksParam, { nil: undefined }),
        fc.option(trickyText, { nil: undefined }),
        (endYear, s, p, n) => {
          const state = fromYearsParams({ n, p, s }, endYear);
          expect(Number.isInteger(state.start)).toBe(true);
          expect(state.start).toBeGreaterThanOrEqual(MIN_START_YEAR);
          expect(state.start).toBeLessThanOrEqual(endYear);
          expect(state.picks.length).toBeGreaterThanOrEqual(1);
          expect(state.picks.length).toBeLessThanOrEqual(MAX_YEARS);
          for (const pick of state.picks) {
            if (pick) expect(resolvePick({ id: pick })).not.toBeNull();
          }
        },
      ),
    );
  });

  // Proof: resize builds `length = clamp(end - start + 1, 1, 60)` entries; entry
  // i reads the old pick at offset (start + i) - old.start, i.e. the same
  // calendar year, when that offset is inside the old array, else null.
  it('resize keeps every pick on its calendar year and clamps the span', () => {
    fc.assert(
      fc.property(
        end.chain((e) => fc.tuple(fc.constant(e), yearsState(e))),
        fc.integer({ max: 2100, min: MIN_START_YEAR }),
        ([endYear, state], start) => {
          const next = resize(state, start, endYear);
          expect(next.start).toBe(start);
          expect(next.picks).toHaveLength(
            Math.max(1, Math.min(MAX_YEARS, endYear - start + 1)),
          );
          next.picks.forEach((pick, i) => {
            const old = start + i - state.start;
            const expected =
              old >= 0 && old < state.picks.length ? state.picks[old] : null;
            expect(pick).toBe(expected);
          });
        },
      ),
    );
  });

  // Proof: with start = state.start and end = lastYear(state), the new length
  // is picks.length (1..60, unclamped) and every offset i maps to old index i.
  it('resize to its own span is the identity', () => {
    fc.assert(
      fc.property(
        end.chain((e) => yearsState(e)),
        (state) => {
          expect(resize(state, state.start, lastYear(state))).toEqual(state);
        },
      ),
    );
  });

  // Proof: encodePicks writes catalog ids (kebab-case, no ',', never '_') or
  // '_' for null, joined by ','. decodePicks splits on ',' and maps '_' back
  // to null and each id to itself (map lookup), padding to `length` with
  // null, which is exactly the input length.
  it('decodePicks(encodePicks(p), p.length) round-trips catalog picks', () => {
    fc.assert(
      fc.property(fc.array(catalogPick, { maxLength: MAX_YEARS }), (picks) => {
        expect(decodePicks(encodePicks(picks), picks.length)).toEqual(picks);
      }),
    );
  });

  // Proof: toYearsParams writes s=start (an integer in range, so it reads
  // back), p=encoded picks with ',' unescaped (length >= 1, so p is
  // non-empty and its comma count fixes the span), and n=title. The span is
  // read from p, not from `end`, so lastYear survives. Title and picks
  // round-trip by the arguments above.
  it('fromYearsParams(toYearsParams(s)) round-trips any valid catalog state', () => {
    fc.assert(
      fc.property(
        end.chain((e) => fc.tuple(fc.constant(e), yearsState(e))),
        fc.integer({ max: 2100, min: 0 }),
        ([endYear, state], later) => {
          // Viewed in any later year, a shared grid keeps its span.
          const viewedIn = endYear + later;
          expect(
            fromYearsParams(parse(toYearsParams(state)), viewedIn),
          ).toEqual(state);
        },
      ),
    );
  });
});
