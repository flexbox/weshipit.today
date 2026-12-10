import {
  decodeSlots,
  encodeSlots,
  GRID_SIZE,
  isValidYear,
  normalizeSlots,
  resolvePick,
  sanitizeTitle,
} from '../lib/grid-state';
import { toTileView } from '../lib/tile-view';
import {
  decodePicks,
  encodePicks,
  isValidStart,
  MAX_YEARS,
} from '../lib/year-state';
import { CATEGORIES, FRAMEWORKS, getFramework, getIcon } from './catalog';
import { EXAMPLE_YEARS } from './example-years';
import { ICONS } from './icons.generated';
import { MY_NINE } from './my-nine';

// Exhaustive checks over the static data files: each test enumerates every
// entry, so passing is a proof for the current data.

const HEX = /^#[0-9A-F]{6}$/i;

describe('catalog data', () => {
  it('ids are unique, even ignoring case (normalizeSlots dedupes lower-cased)', () => {
    const ids = FRAMEWORKS.map((f) => f.id.toLowerCase());
    expect(new Set(ids).size).toBe(ids.length);
  });

  // The URL format reserves ',', '@', '~' and the '_' empty token; the grid
  // round-trip proofs rely on ids being plain kebab-case.
  it('ids are kebab-case, so they survive the URL format untouched', () => {
    for (const { id } of FRAMEWORKS)
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('names are unique, ignoring case (share posts print names)', () => {
    const names = FRAMEWORKS.map((f) => f.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('every category exists and every lookup returns the same entry', () => {
    for (const framework of FRAMEWORKS) {
      expect(Object.keys(CATEGORIES)).toContain(framework.category);
      expect(getFramework(framework.id)).toBe(framework);
    }
  });

  // icons.generated.ts is built from the `icon` fields; a stale file would
  // silently fall back to a monogram.
  it('every icon name is in icons.generated.ts, every generated icon is used', () => {
    const used = new Set<string>();
    for (const framework of FRAMEWORKS) {
      if (!framework.icon) continue;
      expect(ICONS).toHaveProperty([framework.icon]);
      used.add(framework.icon);
    }
    expect(Object.keys(ICONS).filter((key) => !used.has(key))).toEqual([]);
  });

  it('every colour is a #RRGGBB, and every icon has an SVG path', () => {
    for (const framework of FRAMEWORKS) {
      if (framework.color) expect(framework.color).toMatch(HEX);
      const icon = getIcon(framework);
      if (icon) {
        expect(icon.hex).toMatch(HEX);
        expect(icon.path.length).toBeGreaterThan(0);
      }
    }
  });

  it('every catalog framework renders a tile with a valid colour', () => {
    for (const { id } of FRAMEWORKS) {
      const tile = toTileView({ id });
      expect(tile).not.toBeNull();
      expect(tile!.color).toMatch(HEX);
      expect(tile!.mark.length).toBeGreaterThan(0);
    }
  });
});

describe('home page data', () => {
  it('MY_NINE is a full, normalised, resolvable grid that survives the URL', () => {
    expect(MY_NINE.slots).toHaveLength(GRID_SIZE);
    expect(normalizeSlots(MY_NINE.slots)).toEqual(MY_NINE.slots);
    for (const slot of MY_NINE.slots) {
      expect(slot).not.toBeNull();
      expect(resolvePick(slot!)).not.toBeNull();
      if (slot!.year !== undefined) expect(isValidYear(slot!.year)).toBe(true);
    }
    expect(decodeSlots(encodeSlots(MY_NINE.slots))).toEqual(MY_NINE.slots);
    expect(sanitizeTitle(MY_NINE.title)).toBe(MY_NINE.title);
  });

  it('EXAMPLE_YEARS has a valid start, at most 60 years, all resolvable', () => {
    expect(isValidStart(EXAMPLE_YEARS.start, 2026)).toBe(true);
    expect(EXAMPLE_YEARS.picks.length).toBeLessThanOrEqual(MAX_YEARS);
    for (const pick of EXAMPLE_YEARS.picks) {
      if (pick) expect(getFramework(pick)).toBeDefined();
    }
    expect(
      decodePicks(encodePicks(EXAMPLE_YEARS.picks), EXAMPLE_YEARS.picks.length),
    ).toEqual(EXAMPLE_YEARS.picks);
  });
});
