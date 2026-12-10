import type { MetadataRoute } from 'next';

import { SITE_URL } from '../lib/site';
import { buildRobots } from './metadata-routes';

export default function robots(): MetadataRoute.Robots {
  return buildRobots(SITE_URL);
}
