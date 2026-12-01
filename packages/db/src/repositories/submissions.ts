/**
 * Exercise submission repository.
 *
 * @packageDocumentation
 */
import { and, desc, eq } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { exerciseSubmission, lesson } from '../schema/index.ts';
import { lessonIdOf } from './lookup.ts';

/** A submission to record. */
export interface NewSubmission {
  /** Learner. */
  userId: string;
  /** Lesson key. */
  lessonKey: string;
  /** Runtime that executed it. */
  runtime: string;
  /** Submitted code. */
  code: string;
  /** Overall verdict. */
  passed: boolean;
  /** Output and per-test verdicts. */
  result: unknown;
}

/** A stored submission. */
export interface Submission {
  /** Submission id. */
  id: string;
  /** Runtime. */
  runtime: string;
  /** Submitted code. */
  code: string;
  /** Verdict. */
  passed: boolean;
  /** Output and verdicts. */
  result: unknown;
  /** When it was graded. */
  createdAt: Date;
}

/** Reads and writes exercise submissions. */
export class SubmissionRepository {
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
   * Stores a graded submission.
   *
   * @param submission - The submission.
   * @throws Error when the lesson is unknown.
   */
  async record(submission: NewSubmission): Promise<void> {
    const lessonId = await lessonIdOf(this.#db, submission.lessonKey);
    await this.#db.insert(exerciseSubmission).values({
      userId: submission.userId,
      lessonId,
      runtime: submission.runtime,
      code: submission.code,
      passed: submission.passed,
      result: submission.result,
    });
  }

  /**
   * Lists a learner's submissions for a lesson, newest first.
   *
   * @param userId - Learner.
   * @param lessonKey - Lesson key.
   * @param limit - Maximum rows.
   * @returns Submissions.
   */
  async history(userId: string, lessonKey: string, limit = 20): Promise<Submission[]> {
    return this.#db
      .select({
        id: exerciseSubmission.id,
        runtime: exerciseSubmission.runtime,
        code: exerciseSubmission.code,
        passed: exerciseSubmission.passed,
        result: exerciseSubmission.result,
        createdAt: exerciseSubmission.createdAt,
      })
      .from(exerciseSubmission)
      .innerJoin(lesson, eq(lesson.id, exerciseSubmission.lessonId))
      .where(and(eq(exerciseSubmission.userId, userId), eq(lesson.key, lessonKey)))
      .orderBy(desc(exerciseSubmission.createdAt), desc(exerciseSubmission.id))
      .limit(limit);
  }
}
