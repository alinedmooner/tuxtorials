/**
 * Search indexes for the Orama engine of fumadocs-core, one per lesson.
 *
 * @packageDocumentation
 */
import type { Catalog, Lesson } from '@tuxtorials/content';
import type { AdvancedIndex } from 'fumadocs-core/search/server';

import { lessonHref } from '@/lib/content/format';

/** Structured data of a compiled lesson (headings and paragraphs). */
export type StructuredData = AdvancedIndex['structuredData'];

/**
 * Builds one index per lesson that has a compiled document.
 *
 * @param catalog - Built catalogue.
 * @param structuredDataOf - Returns a lesson's structured data, if compiled.
 * @returns Indexes tagged with the track slug (for filtering by track).
 */
export function buildSearchIndexes(
  catalog: Catalog,
  structuredDataOf: (lesson: Lesson) => StructuredData | undefined,
): AdvancedIndex[] {
  const indexes: AdvancedIndex[] = [];
  for (const track of catalog.tracks) {
    for (const course of track.courses) {
      for (const lesson of course.modules.flatMap((module) => module.lessons)) {
        const structuredData = structuredDataOf(lesson);
        if (!structuredData) continue;
        indexes.push({
          id: lesson.key,
          url: lessonHref(lesson.key),
          title: lesson.title,
          description: lesson.description,
          tag: track.slug,
          breadcrumbs: [track.title, course.title],
          structuredData,
        });
      }
    }
  }
  return indexes;
}
