/**
 * `/sitemap.xml`, generated from the catalogue.
 *
 * @packageDocumentation
 */
import { publicEnv } from '@tuxtorials/env/public';
import type { MetadataRoute } from 'next';

import { getCatalog } from '@/lib/content/catalog';
import { buildSitemap } from '@/lib/seo/sitemap';

/**
 * Sitemap route.
 *
 * @returns Every public page.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(getCatalog(), publicEnv.NEXT_PUBLIC_APP_URL);
}
