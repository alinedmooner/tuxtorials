/**
 * Reading order helpers over a built catalogue.
 *
 * @packageDocumentation
 */
import type { Catalog, Lesson } from './catalog.ts';

/** The lessons around the current one. */
export interface LessonNeighbours {
  /** Previous lesson in the course, or `null` at the start. */
  previous: Lesson | null;
  /** Next lesson in the course, or `null` at the end. */
  next: Lesson | null;
}

/**
 * Lists every lesson of a course in reading order, across modules.
 *
 * @param catalog - Built catalogue.
 * @param courseKey - Course key, e.g. `python/fundamentos`.
 * @returns The lessons; empty for an unknown course.
 */
export function courseLessons(catalog: Catalog, courseKey: string): Lesson[] {
  return catalog.courses.get(courseKey)?.modules.flatMap((module) => module.lessons) ?? [];
}

/**
 * Finds the previous and next lessons of a lesson within its course.
 *
 * @param catalog - Built catalogue.
 * @param lessonKey - Lesson key.
 * @returns The neighbours; both `null` for an unknown lesson.
 */
export function lessonNeighbours(catalog: Catalog, lessonKey: string): LessonNeighbours {
  const lesson = catalog.lessons.get(lessonKey);
  if (!lesson) return { previous: null, next: null };
  const ordered = courseLessons(catalog, lesson.courseKey);
  const index = ordered.findIndex((item) => item.key === lessonKey);
  return { previous: ordered[index - 1] ?? null, next: ordered[index + 1] ?? null };
}
