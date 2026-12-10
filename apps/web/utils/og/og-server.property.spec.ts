import fc from 'fast-check';
import { clampParam, ogLogoFileFor } from './og-server';

const value = fc.oneof(
  fc.constant(undefined),
  fc.string({ maxLength: 400, unit: 'grapheme' }),
  fc.array(fc.string({ maxLength: 400 }), { maxLength: 4 }),
);

describe('clampParam (6d47dd4a)', () => {
  // The bug: Edge OG handlers used title, guest and slug at any length.
  it('6d47dd4a: never longer than max, a prefix of the first value, and short values come back whole', () => {
    fc.assert(
      fc.property(value, fc.nat(300), (v, max) => {
        const out = clampParam(v, max);
        const first = (Array.isArray(v) ? v[0] : v) ?? '';
        expect(typeof out).toBe('string');
        expect(out.length).toBeLessThanOrEqual(max);
        expect(first.startsWith(out)).toBe(true);
        if (first.length <= max) expect(out).toBe(first);
        else expect(out).toHaveLength(max);
      }),
      {
        examples: [
          ['x'.repeat(5000), 200],
          [['a'.repeat(500), 'b'], 60],
          [undefined, 0],
        ],
      },
    );
  });

  // Proof: slice(0, max) is idempotent (slice of a slice with the same bound).
  it('is idempotent', () => {
    fc.assert(
      fc.property(value, fc.nat(300), (v, max) => {
        const once = clampParam(v, max);
        expect(clampParam(once, max)).toBe(once);
      }),
    );
  });
});

describe('ogLogoFileFor', () => {
  // Proof: the last path segment loses its last extension (if any) and
  // gains .png, so the result always ends in .png and has no '/'.
  it('maps any logo path to a bare .png file name', () => {
    fc.assert(
      fc.property(
        fc.array(fc.stringMatching(/^[a-z0-9._-]{1,12}$/), {
          maxLength: 4,
          minLength: 1,
        }),
        (segments) => {
          const file = ogLogoFileFor(`/${segments.join('/')}`);
          expect(file.endsWith('.png')).toBe(true);
          expect(file).not.toContain('/');
          expect(ogLogoFileFor(`/images/${file}`)).toBe(file);
        },
      ),
    );
  });
});
