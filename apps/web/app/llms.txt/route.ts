/**
 * `/llms.txt`: a Markdown map of the catalogue for language models.
 *
 * @packageDocumentation
 */
import { publicEnv } from '@tuxtorials/env/public';

import { getCatalog } from '@/lib/content/catalog';
import { buildLlmsTxt } from '@/lib/seo/sitemap';

/**
 * Serves the catalogue map. Static: it only depends on the content.
 *
 * @returns A Markdown response.
 */
export function GET() {
  return new Response(buildLlmsTxt(getCatalog(), publicEnv.NEXT_PUBLIC_APP_URL), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
