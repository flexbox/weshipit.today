import fc from 'fast-check';

import {
  LOCAL_URL,
  PRODUCTION_URL,
  resolveSiteUrl,
  type SiteUrlEnv,
} from './site';

// Vercel sets VERCEL=1 on every build; VERCEL_PROJECT_PRODUCTION_URL is a bare
// host, often the *.vercel.app alias rather than the custom domain.
const vercelHost = fc.oneof(
  fc.domain().map((domain) => `${domain.split('.')[0]}.vercel.app`),
  fc.domain(),
  fc.constant('9frameworks.vercel.app'),
);

const env = fc.record(
  {
    NEXT_PUBLIC_SITE_URL: fc.webUrl(),
    VERCEL: fc.oneof(fc.constant('1'), fc.constant(''), fc.string()),
    VERCEL_PROJECT_PRODUCTION_URL: vercelHost,
  },
  { requiredKeys: [] },
);

// The original bug: on Vercel, the site URL followed the project's
// *.vercel.app host instead of the production domain.
const BUG_ENV: SiteUrlEnv = {
  VERCEL: '1',
  VERCEL_PROJECT_PRODUCTION_URL: '9frameworks-weshipit.vercel.app',
};

function loadSiteUrl(processEnv: SiteUrlEnv): string {
  const saved = { ...process.env };
  const keys = [
    'NEXT_PUBLIC_SITE_URL',
    'VERCEL',
    'VERCEL_PROJECT_PRODUCTION_URL',
  ] as const;
  for (const key of keys) {
    if (processEnv[key] === undefined) delete process.env[key];
    else process.env[key] = processEnv[key];
  }
  let siteUrl = '';
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    siteUrl = require('./site').SITE_URL;
  });
  process.env = saved;
  return siteUrl;
}

describe('site URL', () => {
  // Proof: resolveSiteUrl is `a ?? (b ? P : L)`. When NEXT_PUBLIC_SITE_URL is a
  // string, `??` returns it. Otherwise the result depends only on the
  // truthiness of VERCEL, so VERCEL_PROJECT_PRODUCTION_URL can never reach the
  // output. The three branches below cover every env.
  it('0373157e: resolveSiteUrl ignores VERCEL_PROJECT_PRODUCTION_URL', () => {
    fc.assert(
      fc.property(env, (e) => {
        const url = resolveSiteUrl(e);
        if (e.NEXT_PUBLIC_SITE_URL !== undefined) {
          return url === e.NEXT_PUBLIC_SITE_URL;
        }
        return url === (e.VERCEL ? PRODUCTION_URL : LOCAL_URL);
      }),
      { examples: [[BUG_ENV]] },
    );
  });

  it('0373157e: the SITE_URL constant follows the same rule for any process.env', () => {
    fc.assert(
      fc.property(env, (e) => {
        const url = loadSiteUrl(e);
        if (e.NEXT_PUBLIC_SITE_URL !== undefined) {
          return url === e.NEXT_PUBLIC_SITE_URL;
        }
        return url === (e.VERCEL ? PRODUCTION_URL : LOCAL_URL);
      }),
      { examples: [[BUG_ENV]], numRuns: 60 },
    );
  });

  it('0373157e: on Vercel without an override, SITE_URL is never a *.vercel.app host', () => {
    fc.assert(
      fc.property(vercelHost, (host) => {
        const url = loadSiteUrl({
          VERCEL: '1',
          VERCEL_PROJECT_PRODUCTION_URL: host,
        });
        return url === PRODUCTION_URL && !url.includes('vercel.app');
      }),
      { examples: [['9frameworks-weshipit.vercel.app']], numRuns: 40 },
    );
  });
});
