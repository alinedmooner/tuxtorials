/**
 * `/robots.txt`: everything public is crawlable except the API.
 *
 * @packageDocumentation
 */
import { publicEnv } from '@tuxtorials/env/public';
import type { MetadataRoute } from 'next';

/**
 * Robots route.
 *
 * @returns Crawl rules and the sitemap location.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: `${publicEnv.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
  };
}
