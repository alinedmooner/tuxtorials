/**
 * Key → id lookups shared by the repositories. Learner-facing code speaks in
 * stable content keys; the tables use UUIDs.
 *
 * @packageDocumentation
 */
import { eq } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { course, lesson } from '../schema/index.ts';

/**
 * Finds a course id by key.
 *
 * @param db - Database.
 * @param courseKey - Course key.
 * @returns The id.
 * @throws Error when the course is not indexed.
 */
export async function courseIdOf(db: Db, courseKey: string): Promise<string> {
  const [row] = await db
    .select({ id: course.id })
    .from(course)
    .where(eq(course.key, courseKey))
    .limit(1);
  if (!row) throw new Error(`Unknown course ${courseKey}.`);
  return row.id;
}

/**
 * Finds a lesson id by key.
 *
 * @param db - Database.
 * @param lessonKey - Lesson key.
 * @returns The id.
 * @throws Error when the lesson is not indexed.
 */
export async function lessonIdOf(db: Db, lessonKey: string): Promise<string> {
  const [row] = await db
    .select({ id: lesson.id })
    .from(lesson)
    .where(eq(lesson.key, lessonKey))
    .limit(1);
  if (!row) throw new Error(`Unknown lesson ${lessonKey}.`);
  return row.id;
}
