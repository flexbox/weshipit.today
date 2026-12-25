import fc from 'fast-check';

import { generateMetadata } from '../app/g/page';
import { trickyText } from './arbitraries';

// Whatever a shared link carries: known keys, unknown keys, repeated keys.
const searchParams = fc.dictionary(
  fc.oneof(fc.constantFrom('s', 't', 'y', 'utm_source'), trickyText),
  fc.oneof(trickyText, fc.array(trickyText, { maxLength: 3 })),
  { maxKeys: 6 },
);

describe('48f391fd: shared grids stay out of the index', () => {
  it('48f391fd: /g is noindex, follow for any query string, and never sets its own canonical', async () => {
    await fc.assert(
      fc.asyncProperty(searchParams, async (params) => {
        const metadata = await generateMetadata({
          searchParams: Promise.resolve(params),
        });
        // Each shared grid is a query-string variant of one page.
        expect(metadata.robots).toEqual({ follow: true, index: false });
        // The layout's canonical ("/") applies: a per-grid one would ask
        // Google to index every variant.
        expect(metadata.alternates).toBeUndefined();
      }),
      { examples: [[{}], [{ s: 'react,vue', t: 'My nine' }]] },
    );
  });
});
