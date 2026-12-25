const path = require('path');

const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

const { withPostHogConfig } = require('@posthog/nextjs-config');

const withMDX = require('@next/mdx')({
  extension: /\.mdx?$/,
});

/**
 * @type {import('next').NextConfig}
 **/
const nextConfig = {
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { hostname: 'www.vectorlogo.zone', protocol: 'https' },
      { hostname: 'raw.githubusercontent.com', protocol: 'https' },
      { hostname: 'cdn.worldvectorlogo.com', protocol: 'https' },
      { hostname: 'docs.amplify.aws', protocol: 'https' },
      { hostname: 'media.giphy.com', protocol: 'https' },
      { hostname: 'img.youtube.com', protocol: 'https' },
      { hostname: 'ghchart.rshah.org', protocol: 'https' },
    ],
  },
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  async redirects() {
    const archiveSlugs = [
      'openclassroom-integrateur-web',
      'favicon',
      'takeoff-conf-2013',
      'conseil-dev',
      'reactlive',
      'guide-sublime-text',
      'mesure-pixel',
      'windows-repertoire-git',
      'open-du-web-lille',
      'reactamsterdam',
      'css-evolutif',
      'react-native',
      'fin-psd',
      'fabriks',
      'shell-in-nodejs',
      'atom',
      'afficher-masquer-la-grille-des-pixels-en-zoom-photoshop',
      'svg-helper-ruby',
      'easter-egg-april',
      'template-ruby',
      'sublime-package',
      'site-obese',
      'typography-sass',
      'hebergement-gratuit-ovh',
      'mobile-first-webdesign',
      'truncate',
      'javascript',
      'import-sass',
      'integration-emails',
      'webperf',
      'metier-integrateur-web',
      'certification-google',
      'redaction-briefing',
      '2019',
      'webdesign-adaptatif-5-astuces-indispensables',
      'jamstack',
      'base-design-adaptatif',
      'client-idiot',
    ];

    return [
      {
        destination: 'https://www.linkedin.com/in/david-leuliette/',
        permanent: true,
        source: '/linkedin',
      },
      {
        destination: 'https://twitter.com/intent/follow?screen_name=flexbox_',
        permanent: true,
        source: '/twitter',
      },
      {
        destination: 'https://flexbox.gumroad.com/l/expo-checklist',
        permanent: true,
        source: '/reactnativechecklist',
      },
      {
        destination: 'https://github.com/flexbox',
        permanent: true,
        source: '/view-source',
      },
      // Retired page (it embedded an Airtable form).
      {
        destination: '/',
        permanent: true,
        source: '/start',
      },
      // First calls are booked on cal.com.
      {
        destination: 'https://cal.com/davidl/weshipit-onboarding',
        permanent: true,
        source: '/onboarding',
      },
      ...archiveSlugs.map((slug) => ({
        destination: `https://archive.davidl.fr/blog/${slug}.html`,
        permanent: true,
        source: `/blog/${slug}.html`,
      })),
    ];
  },
  typescript: {
    // 281 errors, mostly styled-components v6 transient-prop typing under React 19.
    // Remove once the styled-components → Tailwind refactor lands.
    ignoreBuildErrors: true,
  },
  webpack: (config) => {
    config.resolve.alias['~'] = path.resolve(__dirname, 'src');
    return config;
  },
};

// Production builds and `next start` use dist/apps/davidl-fr/.next, the
// outputDirectory in vercel.json. The dev server keeps .next in the app dir.
module.exports = (phase, { defaultConfig }) =>
  withPostHogConfig(
    {
      ...withMDX(nextConfig),
      distDir:
        phase === PHASE_DEVELOPMENT_SERVER
          ? '.next'
          : '../../dist/apps/davidl-fr/.next',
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
        releaseName: 'davidl-fr',
      },
    },
  )(phase, { defaultConfig });
