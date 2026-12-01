/**
 * `/api/search?query=…`: full-text search over the lessons (Orama through
 * fumadocs-core). The index is built once per server process.
 *
 * @packageDocumentation
 */
import { createSearchAPI } from 'fumadocs-core/search/server';

import { getCatalog, getLessonDocument } from '@/lib/content/catalog';
import { buildSearchIndexes } from '@/lib/search/indexes';

/** Search endpoint over every compiled lesson. */
const search = createSearchAPI('advanced', {
  indexes: () =>
    buildSearchIndexes(getCatalog(), (lesson) => getLessonDocument(lesson)?.structuredData),
});

/**
 * Answers a search query.
 *
 * @param request - Incoming request with `query` (and optional `tag`).
 * @returns Ranked results as JSON.
 */
export function GET(request: Request) {
  return search.GET(request);
}
