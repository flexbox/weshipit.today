const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');
const { withPostHogConfig } = require('@posthog/nextjs-config');

/**
 * @type {import('next').NextConfig}
 **/
const nextConfig = {};

// Production builds and `next start` use dist/apps/9frameworks/.next, the
// outputDirectory in vercel.json. The dev server keeps .next in the app dir.
module.exports = (phase, { defaultConfig }) =>
  withPostHogConfig(
    {
      ...nextConfig,
      distDir:
        phase === PHASE_DEVELOPMENT_SERVER
          ? '.next'
          : '../../dist/apps/9frameworks/.next',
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
        releaseName: '9frameworks',
      },
    },
  )(phase, { defaultConfig });
