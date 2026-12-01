/** Audience channels on /hq/metrics. Client-safe: no SDK imports. */
export const CHANNELS = [
  'newsletter',
  'leads',
  'youtube',
  'bluesky',
  'x',
  'linkedin',
] as const;
export type Channel = (typeof CHANNELS)[number];

export const PROFILES = {
  bluesky: 'flexbox.bsky.social',
  linkedin: 'david-leuliette',
  x: 'flexbox_',
  youtube: 'UCO0X5b0mQ4eIHitXHXSFUyw',
} as const;
