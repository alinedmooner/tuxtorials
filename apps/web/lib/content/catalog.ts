/**
 * Server-side access to the course catalogue.
 *
 * The catalogue is built once per server process from the fumadocs-mdx
 * collections. Invalid content throws here, which fails the production
 * build instead of serving a broken catalogue.
 *
 * @packageDocumentation
 */
import 'server-only';

import { buildCatalog, type Catalog, type Lesson } from '@tuxtorials/content';
import { lessonsEs } from 'collections/server';

import { toContentEntries } from './adapter';

/** Lazily built Spanish catalogue. */
let catalog: Catalog | undefined;

/**
 * Returns the Spanish catalogue, building it on first use.
 *
 * @returns The validated catalogue.
 * @throws Error listing every content issue when the content is invalid.
 */
export function getCatalog(): Catalog {
  if (catalog) return catalog;
  const result = buildCatalog(toContentEntries(lessonsEs));
  if (!result.ok) {
    const details = result.error.map((issue) => `  ${issue.path}: ${issue.message}`).join('\n');
    throw new Error(`Invalid course content:\n${details}`);
  }
  catalog = result.value;
  return catalog;
}

/** A compiled lesson document. */
export type LessonDocument = (typeof lessonsEs.docs)[number];

/**
 * Finds the compiled MDX document of a lesson.
 *
 * @param lesson - Catalogue lesson.
 * @returns The document, or `undefined` when it is missing.
 */
export function getLessonDocument(lesson: Lesson): LessonDocument | undefined {
  const path = `${lesson.sourcePath.join('/')}.mdx`;
  return lessonsEs.docs.find((doc) => doc.info.path.replaceAll('\\', '/') === path);
}
