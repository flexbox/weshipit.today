/** Site root of the tool directory. */
export const TOOLS_SITE_URL = 'https://weshipit.today/react-native-tools';

/**
 * Link to a tool page. The slug is the only param: an Airtable `id` in the
 * query made crawlers see one page per id (duplicate URLs).
 */
export function toolHref(slug: string) {
  return {
    pathname: '/react-native-tools/[slug]',
    query: { slug },
  };
}

/** Absolute URL of a tool page on this site, for schema.org and sitemaps. */
export function toolPageUrl(slug: string) {
  return `${TOOLS_SITE_URL}/${slug}`;
}
