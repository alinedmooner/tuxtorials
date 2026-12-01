/**
 * Lesson progress repository.
 *
 * @packageDocumentation
 */
import { and, asc, count, eq, sql } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { course, courseModule, lesson, lessonProgress } from '../schema/index.ts';
import { lessonIdOf } from './lookup.ts';

/** Completed and total lessons of a course. */
export interface CourseProgress {
  /** Lessons completed. */
  completed: number;
  /** Active lessons in the course. */
  total: number;
}

/** Reads and writes lesson progress. */
export class ProgressRepository {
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
   * Marks a lesson as completed. Idempotent; keeps the first completion date.
   *
   * @param userId - Learner.
   * @param lessonKey - Lesson key.
   * @param code - Code that completed the exercise, if any.
   * @throws Error when the lesson is unknown.
   */
  async complete(userId: string, lessonKey: string, code?: string): Promise<void> {
    const lessonId = await lessonIdOf(this.#db, lessonKey);
    await this.#db
      .insert(lessonProgress)
      .values({
        userId,
        lessonId,
        status: 'completed',
        completedAt: new Date(),
        lastCode: code ?? null,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          status: 'completed',
          completedAt: sql`coalesce(${lessonProgress.completedAt}, now())`,
          lastCode: code === undefined ? sql`${lessonProgress.lastCode}` : code,
        },
      });
  }

  /**
   * Saves the learner's latest code without changing the status.
   *
   * @param userId - Learner.
   * @param lessonKey - Lesson key.
   * @param code - Code to keep.
   * @throws Error when the lesson is unknown.
   */
  async saveCode(userId: string, lessonKey: string, code: string): Promise<void> {
    const lessonId = await lessonIdOf(this.#db, lessonKey);
    await this.#db
      .insert(lessonProgress)
      .values({ userId, lessonId, lastCode: code })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: { lastCode: code },
      });
  }

  /**
   * Returns the latest code a learner saved for a lesson.
   *
   * @param userId - Learner.
   * @param lessonKey - Lesson key.
   * @returns The code, or `null`.
   */
  async lastCode(userId: string, lessonKey: string): Promise<string | null> {
    const [row] = await this.#db
      .select({ code: lessonProgress.lastCode })
      .from(lessonProgress)
      .innerJoin(lesson, eq(lesson.id, lessonProgress.lessonId))
      .where(and(eq(lessonProgress.userId, userId), eq(lesson.key, lessonKey)))
      .limit(1);
    return row?.code ?? null;
  }

  /**
   * Lists the completed lessons of a course, in course order.
   *
   * @param userId - Learner.
   * @param courseKey - Course key.
   * @returns Lesson keys.
   */
  async completedLessonKeys(userId: string, courseKey: string): Promise<string[]> {
    const rows = await this.#db
      .select({ key: lesson.key })
      .from(lessonProgress)
      .innerJoin(lesson, eq(lesson.id, lessonProgress.lessonId))
      .innerJoin(courseModule, eq(courseModule.id, lesson.moduleId))
      .innerJoin(course, eq(course.id, courseModule.courseId))
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(course.key, courseKey),
          eq(lessonProgress.status, 'completed'),
        ),
      )
      .orderBy(asc(courseModule.position), asc(lesson.position));
    return rows.map((row) => row.key);
  }

  /**
   * Counts completed and total lessons of a course.
   *
   * @param userId - Learner.
   * @param courseKey - Course key.
   * @returns Completed and total lessons.
   */
  async courseProgress(userId: string, courseKey: string): Promise<CourseProgress> {
    const [totals] = await this.#db
      .select({ total: count(lesson.id) })
      .from(lesson)
      .innerJoin(courseModule, eq(courseModule.id, lesson.moduleId))
      .innerJoin(course, eq(course.id, courseModule.courseId))
      .where(and(eq(course.key, courseKey), eq(lesson.active, true)));
    const completed = await this.completedLessonKeys(userId, courseKey);
    return { completed: completed.length, total: totals?.total ?? 0 };
  }
}
