/**
 * Progress summaries computed from the catalogue and the completed lessons.
 *
 * @packageDocumentation
 */
import { courseLessons, type Catalog } from '@tuxtorials/content';

/** Progress of a learner in a course. */
export interface CourseSummary {
  /** Course key. */
  courseKey: string;
  /** Course title. */
  title: string;
  /** Completed lessons that still exist in the course. */
  completed: number;
  /** Lessons in the course. */
  total: number;
  /** Rounded percentage. */
  percent: number;
  /** First lesson not completed yet, or `null` when finished. */
  next: { key: string; title: string } | null;
}

/**
 * Summarises a learner's progress in a course.
 *
 * @param catalog - Built catalogue.
 * @param courseKey - Course key.
 * @param completedKeys - Lesson keys the learner completed.
 * @returns The summary, or `null` for an unknown course.
 */
export function summariseCourse(
  catalog: Catalog,
  courseKey: string,
  completedKeys: readonly string[],
): CourseSummary | null {
  const course = catalog.courses.get(courseKey);
  if (!course) return null;
  const lessons = courseLessons(catalog, courseKey);
  const done = new Set(completedKeys);
  const completed = lessons.filter((lesson) => done.has(lesson.key)).length;
  const next = lessons.find((lesson) => !done.has(lesson.key));
  return {
    courseKey,
    title: course.title,
    completed,
    total: lessons.length,
    percent: lessons.length === 0 ? 0 : Math.round((completed / lessons.length) * 100),
    next: next ? { key: next.key, title: next.title } : null,
  };
}
