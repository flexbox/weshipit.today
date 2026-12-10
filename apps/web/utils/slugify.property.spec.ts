import fc from 'fast-check';
import { slugify } from './slugify';

describe('slugify', () => {
  // Proof: after the last step every character is in [A-Za-z0-9_-] (all
  // others were removed), letters are already lowercase (lowercasing came
  // first and \w has no other letters), and runs of '-' are collapsed. A
  // second pass finds no uppercase, whitespace, '&', other characters or
  // '--' to change, so it is the identity: slugify is idempotent.
  it('outputs only [a-z0-9_-] with no "--", and is idempotent', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 40, unit: 'grapheme' }), (text) => {
        const slug = slugify(text);
        expect(slug).toMatch(/^[a-z0-9_-]*$/);
        expect(slug).not.toContain('--');
        expect(slugify(slug)).toBe(slug);
      }),
      { examples: [['Q&A: React Native — Expo?'], ['  Hello   World  ']] },
    );
  });
});
