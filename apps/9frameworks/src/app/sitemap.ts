import type { MetadataRoute } from 'next';

import { SITE_URL } from '../lib/site';
import { buildSitemap } from './metadata-routes';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(SITE_URL);
}
