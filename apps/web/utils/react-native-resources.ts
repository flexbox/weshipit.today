/**
 * Sections of the React Native resources directory
 * (pages/react-native-resources). The data is capitalized ('Guide'), but an
 * Airtable export or a hand edit can change the casing; the match ignores
 * it, so a record never silently drops out of its section.
 */

export const RESOURCE_BUCKETS = {
  conferences: 'Conference',
  guides: 'Guide',
  newsletters: 'Newsletter',
  podcasts: 'Podcast',
} as const;

export type ResourceBucket = keyof typeof RESOURCE_BUCKETS;

export function hasResourceType(
  record: { fields: { type: string[] } },
  type: string,
): boolean {
  const wanted = type.toLowerCase();
  return record.fields.type.some((t) => t.toLowerCase() === wanted);
}

export function resourceBuckets<T extends { fields: { type: string[] } }>(
  records: T[],
): Record<ResourceBucket, T[]> {
  return {
    conferences: records.filter((r) =>
      hasResourceType(r, RESOURCE_BUCKETS.conferences),
    ),
    guides: records.filter((r) => hasResourceType(r, RESOURCE_BUCKETS.guides)),
    newsletters: records.filter((r) =>
      hasResourceType(r, RESOURCE_BUCKETS.newsletters),
    ),
    podcasts: records.filter((r) =>
      hasResourceType(r, RESOURCE_BUCKETS.podcasts),
    ),
  };
}
