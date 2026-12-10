import fc from 'fast-check';
import { resources } from '../fixtures/resources.fixture';
import {
  RESOURCE_BUCKETS,
  type ResourceBucket,
  resourceBuckets,
} from './react-native-resources';

const recase = fc.constantFrom(
  (s: string) => s,
  (s: string) => s.toLowerCase(),
  (s: string) => s.toUpperCase(),
  (s: string) => s.replace(/^./, (c) => c.toLowerCase()),
);
const typeName = fc.oneof(
  fc
    .tuple(fc.constantFrom(...Object.values(RESOURCE_BUCKETS)), recase)
    .map(([t, f]) => f(t)),
  fc.constantFrom('Course', 'Video', 'Tool'),
);
const records = fc.array(
  fc.record({
    fields: fc.record({
      name: fc.string({ maxLength: 8 }),
      type: fc.array(typeName, { maxLength: 3 }),
    }),
    id: fc.uuid(),
  }),
  { maxLength: 25 },
);

describe('resource sections (3005ac8f)', () => {
  it('3005ac8f: a record lands in a section exactly when one of its types names it, in any casing; sections are ordered subsets', () => {
    fc.assert(
      fc.property(records, (list) => {
        const buckets = resourceBuckets(list);
        for (const [bucket, type] of Object.entries(RESOURCE_BUCKETS)) {
          const expected = list.filter((r) =>
            r.fields.type.some((t) => t.toLowerCase() === type.toLowerCase()),
          );
          expect(buckets[bucket as ResourceBucket]).toEqual(expected);
        }
      }),
      {
        examples: [
          // The bug compared against 'guide' while the data said 'Guide'.
          [
            [
              { fields: { name: 'RN docs', type: ['Guide'] }, id: 'a' },
              { fields: { name: 'This Week', type: ['newsletter'] }, id: 'b' },
            ],
          ],
        ],
      },
    );
  });

  // Exhaustive over the fixture: every resource belongs to at least one
  // section, otherwise the page would list it nowhere.
  it('every real resource shows up in at least one section', () => {
    const buckets = resourceBuckets(resources.records);
    const shown = new Set(
      Object.values(buckets)
        .flat()
        .map((r) => r.id),
    );
    for (const record of resources.records)
      expect(shown.has(record.id)).toBe(true);
  });
});
