import fc from 'fast-check';

import { colorFromName, monogram, readableOnDark } from './color';

const PALETTE = [
  '#F97316',
  '#22D3EE',
  '#A78BFA',
  '#F472B6',
  '#34D399',
  '#FACC15',
  '#60A5FA',
];

const hex = fc.tuple(fc.nat(255), fc.nat(255), fc.nat(255)).map(
  (rgb) =>
    `#${rgb
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()}`,
);

// Same formula as color.ts, kept here to state the property independently.
function luminance(value: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe('color invariants', () => {
  // Proof: readableOnDark returns its input when its luminance is >= 0.08,
  // else '#F4F4F5' whose luminance is ~0.90 >= 0.08. Both branches give a
  // #RRGGBB colour readable on the dark tile, and applying it again lands in
  // the identity branch, so it is idempotent.
  it('readableOnDark always returns a #RRGGBB with luminance >= 0.08, idempotently', () => {
    fc.assert(
      fc.property(hex, (color) => {
        const out = readableOnDark(color);
        expect(out).toMatch(/^#[0-9A-F]{6}$/i);
        expect(luminance(out)).toBeGreaterThanOrEqual(0.08);
        expect([color, '#F4F4F5']).toContain(out);
        expect(readableOnDark(out)).toBe(out);
      }),
      { examples: [['#000000']] },
    );
  });

  // Proof: the hash is computed on name.toLowerCase() and indexed modulo the
  // palette length, so the result is a palette entry; for ASCII,
  // toLowerCase(upper(x)) === toLowerCase(x), so case variants share a colour.
  it('colorFromName is a palette colour, the same for any ASCII casing', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary-ascii' }), (name) => {
        const color = colorFromName(name);
        expect(PALETTE).toContain(color);
        expect(colorFromName(name.toUpperCase())).toBe(color);
        expect(colorFromName(name.toLowerCase())).toBe(color);
      }),
    );
  });

  // The tile draws the monogram in a fixed square: it is meant to be 1–2
  // well-formed characters.
  //
  // COUNTEREXAMPLE (fast-check, shrunk, without the seeded examples): "a ß"
  // -> "ASS" (3 chars) because toUpperCase expands ß; "ßa" -> "SSa" likewise. Also "𝐀" (an astral letter):
  // words[0][0] / slice(0, 2) index UTF-16 units, so "𝐀 b" -> a lone high
  // surrogate + "B", which renders as a replacement glyph.
  it.failing('monogram is 1–2 well-formed characters', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string(),
          fc.string({ unit: 'binary' }),
          fc
            .array(fc.constantFrom('a', 'Z', ' ', '.', 'ß', '𝐀', '#', '1'), {
              maxLength: 8,
            })
            .map((chars) => chars.join('')),
        ),
        (name) => {
          const mark = monogram(name);
          expect(mark.length).toBeGreaterThanOrEqual(1);
          expect(mark.length).toBeLessThanOrEqual(2);
          expect(mark).not.toMatch(
            /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/,
          );
        },
      ),
      { examples: [['ßa'], ['𝐀 b']] },
    );
  });

  // Proof: words are maximal runs of letters, digits and '#'. With >= 2
  // words the result has 2 code units; with 1 word it is its first 1–2 code
  // units; with none it is '?'. Restricted to ASCII letters/digits (no case
  // expansion, no surrogates), the length is 1 or 2.
  it('monogram is 1–2 characters for ASCII names', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary-ascii' }), (name) => {
        const mark = monogram(name);
        expect(mark.length).toBeGreaterThanOrEqual(1);
        expect(mark.length).toBeLessThanOrEqual(2);
      }),
    );
  });
});
