import fc from 'fast-check';
import type { frenchApp } from '../../fixtures/french-apps.fixture';
import { formatAppsByCategory } from './format-apps-by-category';

const url = fc.option(fc.webUrl(), { nil: undefined });
const app = fc.record({
  android_url: fc.option(fc.webUrl(), { nil: null }),
  category: fc.oneof(
    fc.constantFrom('Finance', 'finance', 'FINANCE', 'Travel', 'Food & Drink'),
    fc.string({ maxLength: 12 }),
    fc.constant(undefined),
    fc.constant(null),
  ),
  ios_url: url,
  logo_url: fc.webUrl(),
  name: fc.string({ maxLength: 20, minLength: 1 }),
  podcast_url: url,
  website_url: url,
}) as fc.Arbitrary<frenchApp>;

const sortedNames = (apps: { name: string }[]) =>
  apps.map((a) => a.name).sort();

describe('formatAppsByCategory (05b7cb26)', () => {
  it('05b7cb26: never throws, keeps exactly the apps with a category, and groups categories case-insensitively under unique lowercase keys', () => {
    fc.assert(
      fc.property(fc.array(app, { maxLength: 30 }), (apps) => {
        const groups = formatAppsByCategory(apps);
        const withCategory = apps.filter((a) => a.category);

        expect(sortedNames(groups.flatMap((g) => g.apps))).toEqual(
          sortedNames(withCategory),
        );

        const keys = groups.map((g) => g.category);
        expect(new Set(keys).size).toBe(keys.length);
        for (const key of keys) expect(key).toBe(key.toLowerCase());

        for (const group of groups) {
          const members = withCategory.filter(
            (a) => a.category.toLowerCase() === group.category,
          );
          expect(sortedNames(group.apps)).toEqual(sortedNames(members));
        }
      }),
      {
        examples: [
          // The bug: no category crashed on toLowerCase().
          [
            [
              {
                category: undefined,
                logo_url: 'https://x.co/a.png',
                name: 'NoCat',
              } as unknown as frenchApp,
              {
                category: 'Finance',
                logo_url: 'https://x.co/b.png',
                name: 'Shine',
              } as frenchApp,
              {
                category: 'finance',
                logo_url: 'https://x.co/c.png',
                name: 'Qonto',
              } as unknown as frenchApp,
            ],
          ],
        ],
      },
    );
  });

  // Proof: extractAppData copies each field with `|| null` (logo_url and
  // name as they are), so every truthy link is kept and every falsy one
  // becomes null; nothing else is added.
  it('keeps every link of an app and turns missing ones into null', () => {
    fc.assert(
      fc.property(app, (a) => {
        fc.pre(!!a.category);
        const [group] = formatAppsByCategory([a]);
        const [out] = group.apps;
        for (const key of [
          'android_url',
          'ios_url',
          'podcast_url',
          'website_url',
        ] as const) {
          expect(out[key]).toBe(a[key] || null);
        }
        expect(out.name).toBe(a.name);
        expect(out.logo_url).toBe(a.logo_url);
      }),
    );
  });
});
