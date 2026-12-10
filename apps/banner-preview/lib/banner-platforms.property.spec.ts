import { existsSync } from 'node:fs';
import { join } from 'node:path';

import fc from 'fast-check';

import { BANNERS, bannerUrlFor } from '../components/banners';
import {
  INTERVIEW_LOGOS,
  isPlatform,
  PLATFORM_SIZES,
  queryParam,
} from './banner-platforms';

const PLATFORMS = Object.keys(PLATFORM_SIZES);

describe('banner platforms', () => {
  // isPlatform guards `PLATFORM_SIZES[platform]` in the API route: anything it
  // accepts must have a numeric width and height, or the handler hands
  // `undefined` sizes to ImageResponse.
  //
  // COUNTEREXAMPLE (fast-check, shrunk): "toString". `value in PLATFORM_SIZES`
  // walks the prototype chain, so ?platform=toString (also constructor,
  // __proto__, hasOwnProperty, valueOf…) passes the guard and
  // PLATFORM_SIZES[platform] is a function with no width/height.
  it.failing('isPlatform accepts exactly the keys that have a size', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string(),
          fc.constantFrom(...PLATFORMS),
          fc.constantFrom(
            'toString',
            'constructor',
            '__proto__',
            'hasOwnProperty',
            'valueOf',
          ),
        ),
        (value) => {
          const size = isPlatform(value)
            ? (
                PLATFORM_SIZES as Record<
                  string,
                  { width?: unknown; height?: unknown }
                >
              )[value]
            : undefined;
          const accepted = isPlatform(value);
          expect(accepted).toBe(PLATFORMS.includes(value));
          if (accepted) {
            expect(typeof size?.width).toBe('number');
            expect(typeof size?.height).toBe('number');
          }
        },
      ),
    );
  });

  // Proof: null is rejected by the explicit `value !== null` check, and each
  // own key of PLATFORM_SIZES is `in` the object. Exhaustive over the 4 keys.
  it('isPlatform accepts every real platform and rejects null', () => {
    expect(isPlatform(null)).toBe(false);
    for (const platform of PLATFORMS) expect(isPlatform(platform)).toBe(true);
  });

  // Proof: for an array, the first element (or null when the array is empty,
  // since [][0] is undefined and `?? null` maps it); for a string, itself; for
  // undefined, null. The arbitrary covers the three shapes.
  it('queryParam takes the first value of a repeated param, null when absent', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant(undefined), fc.string(), fc.array(fc.string())),
        (value) => {
          const expected = Array.isArray(value)
            ? (value[0] ?? null)
            : (value ?? null);
          expect(queryParam(value)).toBe(expected);
        },
      ),
    );
  });

  // Exhaustive over the static data: the preview page draws each generated
  // banner at the size listed in BANNERS, so both tables must agree.
  it('every generated banner in BANNERS has the size the API renders', () => {
    for (const banner of BANNERS) {
      if (banner.slug === 'spotify') continue;
      expect(isPlatform(banner.slug)).toBe(true);
      expect(
        PLATFORM_SIZES[banner.slug as keyof typeof PLATFORM_SIZES],
      ).toEqual({ height: banner.height, width: banner.width });
      expect(bannerUrlFor(banner.slug)).toBe(
        `/api/banner?platform=${banner.slug}`,
      );
    }
    const slugs = BANNERS.map((banner) => banner.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  // Exhaustive: the route reads every logo from disk at module load, so one
  // missing file rejects the shared promise and every banner request 500s.
  it('every interview logo exists on disk and is listed once', () => {
    const dir = join(__dirname, '../public/images/podcast-logos');
    for (const { ext, slug } of INTERVIEW_LOGOS) {
      expect(existsSync(join(dir, `${slug}.${ext}`))).toBe(true);
    }
    const slugs = INTERVIEW_LOGOS.map((logo) => logo.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('the Spotify cover is served from public/', () => {
    expect(
      existsSync(join(__dirname, '../public', bannerUrlFor('spotify'))),
    ).toBe(true);
  });
});
