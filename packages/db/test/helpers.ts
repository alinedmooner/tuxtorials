/**
 * Helpers for the integration tests: a client per test file, an empty
 * database before each test, and content fixtures.
 *
 * @packageDocumentation
 */
import { sql } from 'drizzle-orm';
import { inject } from 'vitest';

import { createDatabase, type Database } from '../src/client.ts';
import { course, courseModule, lesson, user } from '../src/schema/index.ts';

/**
 * Connects to the test database.
 *
 * @returns The database handle.
 */
export function connect(): Database {
  return createDatabase(inject('databaseUrl'));
}

/**
 * Empties every application table.
 *
 * @param database - Database handle.
 */
export async function truncateAll(database: Database): Promise<void> {
  await database.db.execute(sql`
    TRUNCATE "user", course, module, lesson, enrollment, lesson_progress, exercise_submission, course_prerequisite, rate_limit
    RESTART IDENTITY CASCADE
  `);
}

/**
 * Inserts a user.
 *
 * @param database - Database handle.
 * @param id - User id.
 * @returns The id.
 */
export async function seedUser(database: Database, id = 'user-1'): Promise<string> {
  await database.db.insert(user).values({ id, name: 'Ada', email: `${id}@tux.test` });
  return id;
}

/**
 * Inserts the course `go/fundamentos` with one module and three lessons.
 *
 * @param database - Database handle.
 * @returns The course id.
 */
export async function seedCourse(database: Database): Promise<string> {
  const [created] = await database.db
    .insert(course)
    .values({
      key: 'go/fundamentos',
      track: 'go',
      title: 'Fundamentos de Go',
      level: 'basico',
      languageVersion: 'Go 1.27',
    })
    .returning({ id: course.id });
  if (!created) throw new Error('course not created');
  const [chapter] = await database.db
    .insert(courseModule)
    .values({ courseId: created.id, key: 'go/fundamentos/intro', title: 'Intro', position: 1 })
    .returning({ id: courseModule.id });
  if (!chapter) throw new Error('module not created');
  await database.db.insert(lesson).values(
    ['hola', 'tipos', 'slices'].map((slug, index) => ({
      moduleId: chapter.id,
      key: `go/fundamentos/intro/${slug}`,
      title: slug,
      type: 'lectura' as const,
      position: index + 1,
      durationMin: 5,
    })),
  );
  return created.id;
}
