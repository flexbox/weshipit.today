const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');
const { withPostHogConfig } = require('@posthog/nextjs-config');

/**
 * @type {import('next').NextConfig}
 **/
const nextConfig = {
  // /api/banner reads the interview logos with fs at runtime; make sure
  // Vercel bundles them with the function.
  images: {
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        hostname: 'placehold.co',
        protocol: 'https',
      },
      {
        hostname: 'gravatar.com',
        protocol: 'https',
      },
    ],
  },
  outputFileTracingIncludes: {
    '/api/banner': ['./public/images/podcast-logos/**'],
  },
};

// Production builds and `next start` use dist/apps/banner-preview/.next, the
// outputDirectory in vercel.json. The dev server keeps .next in the app dir.
module.exports = (phase, { defaultConfig }) =>
  withPostHogConfig(
    {
      ...nextConfig,
      distDir:
        phase === PHASE_DEVELOPMENT_SERVER
          ? '.next'
          : '../../dist/apps/banner-preview/.next',
    },
    {
      host: process.env.POSTHOG_HOST,
      personalApiKey: process.env.POSTHOG_API_KEY ?? '',
      projectId: process.env.POSTHOG_PROJECT_ID,
      sourcemaps: {
        deleteAfterUpload: true,
        enabled:
          process.env.POSTHOG_SOURCEMAPS !== 'off' &&
          Boolean(
            process.env.POSTHOG_API_KEY && process.env.POSTHOG_PROJECT_ID,
          ),
        releaseName: 'banner-preview',
      },
    },
  )(phase, { defaultConfig });
