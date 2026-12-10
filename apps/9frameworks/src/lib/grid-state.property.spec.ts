import fc from 'fast-check';

import { catalogId, slotsParam, trickyText, year } from './arbitraries';
import {
  decodeSlots,
  encodeSlots,
  fromSearchParams,
  GRID_SIZE,
  isValidYear,
  MAX_CUSTOM_NAME_LENGTH,
  MAX_TITLE_LENGTH,
  normalizeSlots,
  resolvePick,
  sanitizeCustomName,
  sanitizeTitle,
  type Slot,
  toSearchParams,
} from './grid-state';

const parse = (query: string) =>
  Object.fromEntries(new URLSearchParams(query)) as Record<string, string>;

const isWellFormed = (text: string) => {
  try {
    encodeURIComponent(text);
    return true;
  } catch {
    return false;
  }
};

const catalogSlot: fc.Arbitrary<Slot> = fc.option(
  fc
    .record({ id: catalogId, year: fc.option(year, { nil: undefined }) })
    .map((pick) =>
      pick.year && isValidYear(pick.year) ? pick : { id: pick.id },
    ),
  { nil: null },
);

// Any slot normalizeSlots may be handed, including ids that collide only by
// case, unknown ids and custom names: the idempotence proof is input-agnostic.
const anySlot: fc.Arbitrary<Slot> = fc.oneof(
  catalogSlot,
  catalogId.map((id) => ({ id: id.toUpperCase() })),
  trickyText.map((id) => ({ id })),
  fc.constant(null),
);

// A title the app can produce and keep: sanitizing it again changes nothing.
const stableTitle = fc
  .string({ maxLength: 60 })
  .map(sanitizeTitle)
  .filter((t) => sanitizeTitle(t) === t && isWellFormed(t));

describe('grid-state invariants', () => {
  // Proof: decodeSlots returns normalizeSlots(...), which starts from
  // emptySlots() (length GRID_SIZE) and only assigns indexes < GRID_SIZE, so
  // the length is always 9. Every assigned slot comes from decodeToken, which
  // returns either null or `{ id: resolved.framework.id }` for a pick that
  // resolvePick accepted: a catalog id (resolves again by map lookup) or
  // customId(name) with name = sanitize(x) non-empty and starting with a
  // non-space (trim runs before slice), so sanitizing it again is non-empty and
  // it resolves. Years are kept only when isValidYear. No step can throw:
  // split/slice/replace/Number/Map.get are total on strings.
  it('decodeSlots is total: 9 slots, each resolvable, valid years, unique ids', () => {
    fc.assert(
      fc.property(fc.option(slotsParam, { nil: undefined }), (value) => {
        const slots = decodeSlots(value);
        expect(slots).toHaveLength(GRID_SIZE);
        const ids = slots.flatMap((slot) =>
          slot ? [slot.id.toLowerCase()] : [],
        );
        expect(new Set(ids).size).toBe(ids.length);
        for (const slot of slots) {
          if (!slot) continue;
          expect(resolvePick(slot)).not.toBeNull();
          if (slot.year !== undefined)
            expect(isValidYear(slot.year)).toBe(true);
        }
      }),
    );
  });

  // Proof: normalizeSlots keeps the first occurrence of each lower-cased id at
  // its index among the first 9 entries. On an already normalised array every
  // id is unique and every index < 9, so each slot is kept where it is.
  it('normalizeSlots is idempotent', () => {
    fc.assert(
      fc.property(fc.array(anySlot, { maxLength: 14 }), (slots) => {
        const once = normalizeSlots(slots);
        expect(normalizeSlots(once)).toEqual(once);
      }),
    );
  });

  // Proof: encodeSlots writes `id` or `id@year` joined by ','. Catalog ids
  // are kebab-case (checked exhaustively in catalog.property.spec.ts), so they
  // contain no ',' or '@' and are never '_' or '~…'. A valid year is a 4-digit
  // integer, so Number(`${year}`) === year. decodeToken therefore splits each
  // token back into the same id and year, and normalizeSlots leaves the
  // already-unique slots in place.
  it('decodeSlots(encodeSlots(s)) round-trips catalog grids', () => {
    fc.assert(
      fc.property(fc.array(catalogSlot, { maxLength: 9 }), (slots) => {
        const normal = normalizeSlots(slots);
        expect(decodeSlots(encodeSlots(normal))).toEqual(normal);
      }),
    );
  });

  // COUNTEREXAMPLE (fast-check, shrunk): "! ! ! ! ! ! ! ! ! ! ! ! !" (25
  // chars). sanitize trims BEFORE slicing to 24, so the slice ends on a space:
  // "! ! … ! " -> sanitizing again trims it. Same with 'a'.repeat(23) + ' b'.
  // Harmless for ids (customId sanitizes twice, see below) but the displayed
  // name keeps a trailing space.
  it.failing('sanitizeCustomName is idempotent', () => {
    fc.assert(
      fc.property(trickyText, (name) => {
        const once = sanitizeCustomName(name);
        expect(sanitizeCustomName(once)).toBe(once);
      }),
      { examples: [[`${'a'.repeat(23)} b`]] },
    );
  });

  // COUNTEREXAMPLE (fast-check, shrunk): "! ! ! … !" (41 chars, 21 '!').
  // Same cause, MAX_TITLE_LENGTH = 40: the slice keeps a trailing space, so a
  // title read from a shared URL differs from the one written back on remix.
  it.failing('sanitizeTitle is idempotent', () => {
    fc.assert(
      fc.property(trickyText, (title) => {
        const once = sanitizeTitle(title);
        expect(sanitizeTitle(once)).toBe(once);
      }),
      { examples: [[`${'a'.repeat(39)} b`]] },
    );
  });

  // Proof: sanitize is not idempotent, but sanitize∘sanitize is. Let
  // y = sanitize(x): no ',', '@', '~', no whitespace runs, length <= 24, first
  // char non-space; only its last char may be a space. z = sanitize(y) is just
  // trim(y), and sanitize(z) = z (nothing to strip, collapse, trim or cut).
  // resolvePick('~' + x) returns id customId(sanitize(x)) = '~' + z, so a
  // decoded custom id is always a fixed point. Re-decoding '~' + z gives
  // name sanitize(z) = z and id '~' + z again. z has no ',' or '@', so the
  // token splits back intact; valid years survive as in the catalog proof;
  // dedupe sees the same lower-cased ids in the same order.
  it('decode ∘ encode is stable on any decoded grid (custom names included)', () => {
    fc.assert(
      fc.property(slotsParam, (value) => {
        const slots = decodeSlots(value);
        expect(decodeSlots(encodeSlots(slots))).toEqual(slots);
      }),
      { examples: [[`~${'a'.repeat(23)} b`]] },
    );
  });

  // Proof: see the fixed-point argument above.
  it('sanitizeCustomName ∘ sanitizeCustomName is idempotent', () => {
    fc.assert(
      fc.property(trickyText, (name) => {
        const twice = sanitizeCustomName(sanitizeCustomName(name));
        expect(sanitizeCustomName(twice)).toBe(twice);
      }),
      { examples: [[`${'a'.repeat(23)} b`]] },
    );
  });

  // COUNTEREXAMPLE (fast-check, shrunk): ["react", "\u0000" x 39 + "\u{10000}"];
  // readable form: title 'a'.repeat(39) + '😀'. slice(0, 40) cuts the emoji's
  // surrogate pair in half, and encodeURIComponent throws
  // "URIError: URI malformed" on the lone high surrogate. The same happens to
  // a custom name at the 24-char cap. Any grid whose title or custom name
  // lands an astral char on the cap crashes share-link generation.
  it.failing('toSearchParams never throws on a state the app decoded', () => {
    fc.assert(
      fc.property(slotsParam, trickyText, (f, n) => {
        const state = fromSearchParams({ f, n });
        expect(() => toSearchParams(state)).not.toThrow();
      }),
      { examples: [['react', `${'a'.repeat(39)}😀`]] },
    );
  });

  // Proof: toSearchParams writes f=encodeURIComponent(encodeSlots(slots)) with
  // ',' and '@' put back (URLSearchParams decodes them unchanged), and
  // n=encodeURIComponent(sanitizeTitle(title)), which URLSearchParams decodes
  // to the same well-formed string ('+' is escaped as %2B, so it is never read
  // as a space). The title is chosen stable under sanitizeTitle, and the slots
  // round-trip by the catalog proof above. fromSearchParams then rebuilds the
  // same state.
  it('fromSearchParams(toSearchParams(s)) round-trips catalog grids with stable titles', () => {
    fc.assert(
      fc.property(
        fc.array(catalogSlot, { maxLength: 9 }),
        stableTitle,
        (slots, title) => {
          const state = { slots: normalizeSlots(slots), title };
          expect(fromSearchParams(parse(toSearchParams(state)))).toEqual(state);
        },
      ),
    );
  });

  // Proof: both sanitizers end with slice(0, MAX), so the UTF-16 length is
  // capped; replace/trim cannot make it longer than that slice.
  it('sanitized titles and custom names respect their length caps', () => {
    fc.assert(
      fc.property(trickyText, (text) => {
        expect(sanitizeTitle(text).length).toBeLessThanOrEqual(
          MAX_TITLE_LENGTH,
        );
        const name = sanitizeCustomName(text);
        expect(name.length).toBeLessThanOrEqual(MAX_CUSTOM_NAME_LENGTH);
        expect(name).not.toMatch(/[,@~]/);
      }),
    );
  });
});
