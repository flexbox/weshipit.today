import fc from 'fast-check';
import {
  frenchAppsFixture,
  type filteredApp,
} from '../../fixtures/french-apps.fixture';
import { appViews, sortCategories } from './app-views';
import { formatAppsByCategory } from './format-apps-by-category';

const link = fc.option(fc.webUrl(), { nil: null });
const app: fc.Arbitrary<filteredApp> = fc.record({
  android_url: link,
  ios_url: link,
  logo_url: fc.webUrl(),
  name: fc.string({ maxLength: 12, minLength: 1 }),
  podcast_url: link,
  website_url: link,
});
const categories = fc.array(
  fc.record({
    apps: fc.array(app, { maxLength: 6 }),
    category: fc.string({ maxLength: 10 }),
  }),
  { maxLength: 8 },
);

const sortedByName = (apps: filteredApp[]) =>
  apps.every((a, i) => i === 0 || apps[i - 1].name.localeCompare(a.name) <= 0);

const PLATFORMS = {
  android: 'android_url',
  ios: 'ios_url',
  podcast: 'podcast_url',
  web: 'website_url',
} as const;

describe('French apps views (98ccf551)', () => {
  it('98ccf551: categories are sorted by localeCompare', () => {
    fc.assert(
      fc.property(categories, (cats) => {
        const sorted = sortCategories([...cats]);
        expect(sorted).toHaveLength(cats.length);
        for (let i = 1; i < sorted.length; i += 1)
          expect(
            sorted[i - 1].category.localeCompare(sorted[i].category),
          ).toBeLessThanOrEqual(0);
      }),
    );
  });

  it('98ccf551: the alphabetical view is a sorted permutation of every app, and each platform view is the ordered subset with that link', () => {
    fc.assert(
      fc.property(categories, (cats) => {
        const views = appViews(cats);
        const all = cats.flatMap((c) => c.apps);
        expect(views.sortedApps).toHaveLength(all.length);
        expect(
          [...views.sortedApps].sort((a, b) => all.indexOf(a) - all.indexOf(b)),
        ).toEqual(all);
        expect(new Set(views.sortedApps).size).toBe(new Set(all).size);
        expect(sortedByName(views.sortedApps)).toBe(true);

        for (const [view, key] of Object.entries(PLATFORMS)) {
          const list = views[view as keyof typeof PLATFORMS];
          expect(list).toEqual(views.sortedApps.filter((a) => !!a[key]));
        }
      }),
    );
  });

  // Exhaustive over the fixture: what getStaticProps actually builds.
  it('on the real data, categories are sorted and the views cover every categorized app', () => {
    const groups = sortCategories(
      formatAppsByCategory(frenchAppsFixture.records),
    );
    const keys = groups.map((g) => g.category);
    expect(keys).toEqual([...keys].sort((a, b) => a.localeCompare(b)));
    const views = appViews(groups);
    expect(views.sortedApps).toHaveLength(
      frenchAppsFixture.records.filter((r) => r.category).length,
    );
    expect(sortedByName(views.sortedApps)).toBe(true);
  });
});
