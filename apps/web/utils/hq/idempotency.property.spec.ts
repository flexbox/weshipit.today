/**
 * @jest-environment node
 */
import fc from 'fast-check';
import { isDeepStrictEqual } from 'node:util';
import { visitorEmailKey } from './idempotency';

/** Same value with every object's keys in a random order, at every depth. */
function shuffleKeys(value: unknown, seed: number): unknown {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => shuffleKeys(v, seed + 1));
  const entries = Object.entries(value as Record<string, unknown>);
  // Deterministic shuffle from the seed: rotate, then maybe reverse.
  const rotated = entries.map(
    (_, i) => entries[(i + seed) % Math.max(entries.length, 1)],
  );
  const ordered = seed % 2 ? rotated.reverse() : rotated;
  return Object.fromEntries(
    ordered.map(([k, v]) => [k, shuffleKeys(v, seed * 31 + 7)]),
  );
}

/** What JSON sees: -0 becomes 0, key order does not count. */
const sameJson = (a: unknown, b: unknown) =>
  isDeepStrictEqual(
    JSON.parse(JSON.stringify(a ?? null)),
    JSON.parse(JSON.stringify(b ?? null)),
  );

const leadId = fc.uuid();
const source = fc.oneof(
  fc.constantFrom('audit:security', 'audit:iphone-duo', 'newsletter-page'),
  fc.string({ maxLength: 20 }),
);
const magnet = fc.option(fc.string({ maxLength: 20 }), { nil: null });
const primitive = fc.oneof(
  fc.string({ maxLength: 8 }),
  fc.integer(),
  fc.boolean(),
  fc.constant(null),
);
/** Nested objects; arrays hold primitives only (see the it.failing below). */
const { tree } = fc.letrec<{ tree: unknown }>((tie) => ({
  tree: fc.oneof(
    { depthSize: 'small', withCrossShrink: true },
    primitive,
    fc.array(primitive, { maxLength: 3 }),
    fc.dictionary(fc.string({ maxLength: 4 }), tie('tree'), { maxKeys: 4 }),
  ),
}));
const meta = fc.option(tree, { nil: undefined });
const submission = fc.record({ magnet, meta, source });

describe('visitorEmailKey (9c47b00c)', () => {
  it('9c47b00c: is deterministic, prefixed by the lead id, and ignores the key order of meta at any depth', () => {
    fc.assert(
      fc.property(leadId, submission, fc.nat(1000), (id, sub, seed) => {
        const key = visitorEmailKey(id, sub);
        expect(key).toBe(visitorEmailKey(id, { ...sub }));
        expect(key.startsWith(`visitor-${id}-`)).toBe(true);
        expect(key).toMatch(/-[0-9a-f]{16}$/);
        expect(
          visitorEmailKey(id, { ...sub, meta: shuffleKeys(sub.meta, seed) }),
        ).toBe(key);
      }),
    );
  });

  it('9c47b00c: a different source, magnet or meta for the same lead gives a different key', () => {
    fc.assert(
      fc.property(leadId, submission, submission, (id, a, b) => {
        const same =
          a.source === b.source &&
          (a.magnet ?? null) === (b.magnet ?? null) &&
          sameJson(a.meta, b.meta);
        fc.pre(!same);
        expect(visitorEmailKey(id, a)).not.toBe(visitorEmailKey(id, b));
      }),
      {
        examples: [
          // The bug: a retaken Self-Audit with new answers reused the
          // first email's key (`visitor-${lead.id}`), so nothing was sent.
          [
            'lead-1',
            { magnet: null, meta: { score: 40 }, source: 'audit:security' },
            { magnet: null, meta: { score: 80 }, source: 'audit:security' },
          ],
          // A second, different Self-Audit by the same address.
          [
            'lead-1',
            { magnet: null, meta: undefined, source: 'audit:security' },
            { magnet: null, meta: undefined, source: 'audit:iphone-duo' },
          ],
        ],
      },
    );
  });

  // COUNTEREXAMPLE (fast-check, shrunk):
  //   meta = [{ "": "", " ": null, "!": null }]  vs the same object with its
  //   keys in another order → two different keys.
  // sortKeys() returns arrays as they are, so objects inside an array keep
  // their request key order. Not reachable today: subscribeSchema only lets
  // flat string/number/boolean meta through. Source left unchanged.
  it.failing('ignores key order inside objects nested in arrays', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        fc.array(
          fc.dictionary(fc.string({ maxLength: 4 }), primitive, {
            maxKeys: 4,
            minKeys: 2,
          }),
          { maxLength: 3, minLength: 1 },
        ),
        fc.nat(1000),
        (id, list, seed) => {
          const sub = { meta: list, source: 'audit:security' };
          expect(
            visitorEmailKey(id, { ...sub, meta: shuffleKeys(list, seed) }),
          ).toBe(visitorEmailKey(id, sub));
        },
      ),
      { examples: [['lead-1', [{ '': '', ' ': null, '!': null }], 0]] },
    );
  });
});
