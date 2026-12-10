// Pure parts of pages/api/banner.tsx, kept out of pages/ so they are not
// served as a route and can be tested without next/og.

// Generator handles social banner sizes + a 1200×630 og:image variant.
// The Spotify cover is served as a static image from public/.
export const PLATFORM_SIZES = {
  linkedin: { height: 396, width: 1584 },
  og: { height: 630, width: 1200 },
  x: { height: 500, width: 1500 },
  youtube: { height: 1440, width: 2560 },
} as const;

export type Platform = keyof typeof PLATFORM_SIZES;

export function isPlatform(value: string | null): value is Platform {
  return value !== null && value in PLATFORM_SIZES;
}

// Interview logos rendered in the banner footer, ordered by episode number
// (oldest interview first). Files live under /public/images/podcast-logos/
// and are read from disk; next.config.js traces them into the function.
// Stored as PNG because Satori's webp decoder silently drops images, and
// odisei-music originally came in as JPG.
export const INTERVIEW_LOGOS: ReadonlyArray<{
  slug: string;
  ext: 'png' | 'jpg';
}> = [
  { ext: 'png', slug: 'cdiscount' }, // #1
  { ext: 'png', slug: 'alan' }, // #2
  { ext: 'png', slug: 'karnott' }, // #4
  { ext: 'png', slug: 'swan' }, // #5
  { ext: 'png', slug: 'ekklo' }, // #6
  { ext: 'png', slug: 'ornikar' }, // #11
  { ext: 'png', slug: 'shine' }, // #14
  { ext: 'png', slug: 'rosk' }, // #15
  { ext: 'jpg', slug: 'odisei-music' }, // #16
  { ext: 'png', slug: 'this-week-in-react' }, // #23
  { ext: 'png', slug: 'skia' }, // #24
];

export const queryParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? null;
