/**
 * Public API of the database package.
 *
 * @packageDocumentation
 */
export { createDatabase, type Database, type Db } from './client.ts';
export { EnrollmentRepository } from './repositories/enrollments.ts';
export { ProgressRepository, type CourseProgress } from './repositories/progress.ts';
export {
  SubmissionRepository,
  type NewSubmission,
  type Submission,
} from './repositories/submissions.ts';
export * as schema from './schema/index.ts';
export {
  ContentIndexRepository,
  type IndexCourse,
  type IndexLesson,
  type IndexModule,
  type IndexSnapshot,
  type SyncReport,
} from './repositories/content-index.ts';
export { PostgresRateLimiter, type PostgresRateLimiterOptions } from './repositories/rate-limit.ts';
