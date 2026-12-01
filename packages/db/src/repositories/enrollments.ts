/**
 * Enrolment repository.
 *
 * @packageDocumentation
 */
import { and, asc, eq } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { course, enrollment } from '../schema/index.ts';
import { courseIdOf } from './lookup.ts';

/** Reads and writes enrolments. */
export class EnrollmentRepository {
  readonly #db: Db;

  /**
   * Creates the repository.
   *
   * @param db - Database.
   */
  constructor(db: Db) {
    this.#db = db;
  }

  /**
   * Enrols a learner in a course. Idempotent.
   *
   * @param userId - Learner.
   * @param courseKey - Course key.
   * @throws Error when the course is unknown.
   */
  async enroll(userId: string, courseKey: string): Promise<void> {
    const courseId = await courseIdOf(this.#db, courseKey);
    await this.#db.insert(enrollment).values({ userId, courseId }).onConflictDoNothing();
  }

  /**
   * Tells whether a learner is enrolled in a course.
   *
   * @param userId - Learner.
   * @param courseKey - Course key.
   * @returns Whether an enrolment exists.
   */
  async isEnrolled(userId: string, courseKey: string): Promise<boolean> {
    const [row] = await this.#db
      .select({ id: enrollment.id })
      .from(enrollment)
      .innerJoin(course, eq(course.id, enrollment.courseId))
      .where(and(eq(enrollment.userId, userId), eq(course.key, courseKey)))
      .limit(1);
    return Boolean(row);
  }

  /**
   * Lists the courses a learner is enrolled in, oldest enrolment first.
   *
   * @param userId - Learner.
   * @returns Course keys.
   */
  async listCourseKeys(userId: string): Promise<string[]> {
    const rows = await this.#db
      .select({ key: course.key })
      .from(enrollment)
      .innerJoin(course, eq(course.id, enrollment.courseId))
      .where(eq(enrollment.userId, userId))
      .orderBy(asc(enrollment.enrolledAt));
    return rows.map((row) => row.key);
  }
}
