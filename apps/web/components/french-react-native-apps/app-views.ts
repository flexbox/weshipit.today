import type { filteredApp } from '../../fixtures/french-apps.fixture';

/**
 * The views of /french-react-native-apps besides "Category": every app by
 * name, then one list per platform link, each keeping the name order.
 */
export function sortCategories<T extends { category: string }>(
  categorizedApps: T[],
): T[] {
  return categorizedApps.sort((a, b) => a.category.localeCompare(b.category));
}

export function appViews(categorizedApps: { apps: filteredApp[] }[]) {
  const allApps = categorizedApps.flatMap((category) => category.apps);
  const sortedApps = [...allApps].sort((a, b) => a.name.localeCompare(b.name));
  return {
    android: sortedApps.filter((app) => !!app.android_url),
    ios: sortedApps.filter((app) => !!app.ios_url),
    podcast: sortedApps.filter((app) => !!app.podcast_url),
    sortedApps,
    web: sortedApps.filter((app) => !!app.website_url),
  };
}
