/**
 * Learner data: enrolments, lesson progress and exercise submissions.
 *
 * @packageDocumentation
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

import { user } from './auth.ts';
import { course, lesson } from './content.ts';

/** Enrolment status. */
export const enrollmentStatusEnum = pgEnum('enrollment_status', ['active', 'completed']);
/** Lesson progress status. */
export const progressStatusEnum = pgEnum('progress_status', ['in_progress', 'completed']);

/** A learner enrolled in a course. */
export const enrollment = pgTable(
  'enrollment',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => course.id, { onDelete: 'cascade' }),
    status: enrollmentStatusEnum('status').notNull().default('active'),
    enrolledAt: timestamp('enrolled_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [unique('enrollment_user_course_unique').on(table.userId, table.courseId)],
);

/** Progress of a learner in a lesson. */
export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lesson.id, { onDelete: 'cascade' }),
    status: progressStatusEnum('status').notNull().default('in_progress'),
    /** Last code the learner wrote in the exercise. */
    lastCode: text('last_code'),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [unique('lesson_progress_user_lesson_unique').on(table.userId, table.lessonId)],
);

/** A graded exercise submission. */
export const exerciseSubmission = pgTable(
  'exercise_submission',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lesson.id, { onDelete: 'cascade' }),
    runtime: text('runtime').notNull(),
    code: text('code').notNull(),
    /** Output and per-test verdicts. */
    result: jsonb('result').notNull(),
    passed: boolean('passed').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('exercise_submission_user_lesson_idx').on(table.userId, table.lessonId, table.createdAt),
  ],
);

/** Fixed-window counters of the rate limiter, shared by every server instance. */
export const rateLimit = pgTable('rate_limit', {
  key: text('key').primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
  count: integer('count').notNull(),
});
