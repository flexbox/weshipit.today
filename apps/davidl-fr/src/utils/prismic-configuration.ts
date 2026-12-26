import * as prismic from '@prismicio/client';
import * as prismicNext from '@prismicio/next';

const PRISMIC_API_ENDPOINT =
  process.env.PRISMIC_API_ENDPOINT ||
  'https://your-repo-name.cdn.prismic.io/api/v2';
const PRISMIC_ACCESS_TOKEN = process.env.PRISMIC_ACCESS_TOKEN;

// Client method to query Prismic
// Connects to the given repository to facilitate data queries

export const createClient = (config = {}) => {
  const client = prismic.createClient(PRISMIC_API_ENDPOINT, {
    accessToken: PRISMIC_ACCESS_TOKEN,
    fetchOptions:
      process.env.NODE_ENV === 'production'
        ? { cache: 'force-cache' }
        : { cache: 'default' },
    ...config,
  });

  prismicNext.enableAutoPreviews({ client });

  return client;
};
