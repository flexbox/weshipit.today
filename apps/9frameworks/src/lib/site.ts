export const SITE_NAME = '9frameworks';

export const PRODUCTION_URL = 'https://9frameworks.weshipit.today';
export const LOCAL_URL = 'http://localhost:4500';

export interface SiteUrlEnv {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
}

// Pure so it can be tested against any env. Never read
// VERCEL_PROJECT_PRODUCTION_URL: it points at the *.vercel.app host.
export function resolveSiteUrl(env: SiteUrlEnv): string {
  return env.NEXT_PUBLIC_SITE_URL ?? (env.VERCEL ? PRODUCTION_URL : LOCAL_URL);
}

// Each variable is read by its full name so Next can inline it at build time.
export const SITE_URL = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL: process.env.VERCEL,
});

export const SHARE_TEXT =
  'The 9 frameworks that shaped me as a developer. What are yours?';

export const YEARS_SHARE_TEXT =
  'My framework of the year, every year since I started coding. What are yours?';
