import fc from 'fast-check';
import {
  type CategorizedStarters,
  type StarterLevel,
  type StarterRecord,
  starters,
} from '../fixtures/starters.fixture';
import { categorizeStarters, starterLevels } from './react-native-starters';

const LEVELS: StarterLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const record = (level: StarterLevel, i: number): StarterRecord => ({
  createdTime: '2026-01-01',
  fields: { level, name: `s${i}`, slug: `s${i}` },
  id: `rec${i}`,
});
const records = fc
  .array(fc.constantFrom(...LEVELS), { maxLength: 40 })
  .map((levels) => levels.map(record));

const categorized = (list: StarterRecord[]): CategorizedStarters[] =>
  LEVELS.map((title) => ({
    records: list.filter((r) => r.fields.level === title),
    title,
  }));

describe('starters SEO count (750ff949)', () => {
  it('750ff949: the count is the sum of records, whatever the split into categories', () => {
    fc.assert(
      fc.property(records, fc.nat(), (list, shift) => {
        const { totalStarters } = starterLevels(categorized(list));
        expect(totalStarters).toBe(list.length);
        // Any other split into (possibly empty) categories gives the same.
        const cut = list.length ? shift % (list.length + 1) : 0;
        const other: CategorizedStarters[] = [
          { records: list.slice(0, cut), title: 'Beginner' },
          { records: [], title: 'Intermediate' },
          { records: list.slice(cut), title: 'Advanced' },
        ];
        expect(starterLevels(other).totalStarters).toBe(list.length);
      }),
      // The bug counted categories (3), not starters.
      {
        examples: [
          [
            [
              record('Beginner', 1),
              record('Beginner', 2),
              record('Advanced', 3),
              record('Advanced', 4),
            ],
            0,
          ],
        ],
      },
    );
  });

  // COUNTEREXAMPLE: lodash round(total, -1) rounds to the NEAREST ten, not
  // down as the comment says. Shrunk: total = 5 → "10+ starter kits". The
  // live data has 18 starters, so the page says "20+" today (checked in the
  // last test). Source left unchanged.
  it.failing(
    '750ff949: the rounded SEO count is never greater than the true total',
    () => {
      fc.assert(
        fc.property(records, (list) => {
          const { seoCount, totalStarters } = starterLevels(categorized(list));
          expect(seoCount).toBeLessThanOrEqual(totalStarters);
        }),
        { examples: [[[1, 2, 3, 4, 5].map((i) => record('Beginner', i))]] },
      );
    },
  );

  it.failing('on the real data, the "N+ starter kits" claim is true', () => {
    const { seoCount, totalStarters } = starterLevels(
      categorizeStarters([...starters.records]),
    );
    expect(seoCount).toBeLessThanOrEqual(totalStarters);
  });
});

describe('starter levels (e038eed2)', () => {
  it('e038eed2: every level shown has a starter, no non-empty level is dropped, and navigation matches levels', () => {
    fc.assert(
      fc.property(records, (list) => {
        const input = categorized(list);
        const { levels } = starterLevels(input);
        for (const level of levels)
          expect(level.records.length).toBeGreaterThan(0);
        expect(levels).toEqual(input.filter((c) => c.records.length > 0));
        // The page builds its navigation and sections from `levels`.
        const navigation = levels.map((c) => c.title);
        expect(navigation).toEqual(
          LEVELS.filter((t) => list.some((r) => r.fields.level === t)),
        );
      }),
      // The bug: an empty Intermediate level still got a section and a link.
      { examples: [[[record('Beginner', 1), record('Advanced', 2)]]] },
    );
  });
});

describe('categorizeStarters', () => {
  // Proof: each record lands in exactly one bucket chosen by its lowercased
  // level, buckets are listed Beginner, Intermediate, Advanced, and the
  // records are pushed in sorted order, so every bucket is a stable
  // partition of the input by level.
  it('partitions the records by level, Beginner first, keeping every record once', () => {
    fc.assert(
      fc.property(records, (list) => {
        const groups = categorizeStarters([...list]);
        expect(groups.map((g) => g.title)).toEqual(LEVELS);
        expect(
          groups.flatMap((g) => g.records.map((r) => r.id)).sort(),
        ).toEqual(list.map((r) => r.id).sort());
        for (const group of groups)
          for (const r of group.records)
            expect(r.fields.level).toBe(group.title);
      }),
    );
  });

  it('every real starter has a known level, so none is silently dropped', () => {
    const groups = categorizeStarters([...starters.records]);
    expect(groups.reduce((n, g) => n + g.records.length, 0)).toBe(
      starters.records.length,
    );
    expect(new Set(starters.records.map((r) => r.id)).size).toBe(
      starters.records.length,
    );
  });
});
