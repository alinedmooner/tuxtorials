/**
 * Learning service of the web app (Data Access Layer): repositories bound
 * to the shared database, the domain event bus, and the catalogue.
 *
 * @packageDocumentation
 */
import 'server-only';

import { EnrollmentRepository, ProgressRepository, SubmissionRepository } from '@tuxtorials/db';

import { getCatalog } from '@/lib/content/catalog';
import { getDatabase } from '@/lib/db';
import { createEventBus, type EventBus } from '@/lib/events/bus';

import { summariseCourse, type CourseSummary } from './progress';

/** Lazily created services. */
let services:
  | {
      enrollments: EnrollmentRepository;
      progress: ProgressRepository;
      submissions: SubmissionRepository;
      events: EventBus;
    }
  | undefined;

/**
 * Returns the learning services.
 *
 * @returns Repositories and the event bus.
 */
export function learning() {
  if (!services) {
    const { db } = getDatabase();
    services = {
      enrollments: new EnrollmentRepository(db),
      progress: new ProgressRepository(db),
      submissions: new SubmissionRepository(db),
      events: createEventBus(),
    };
  }
  return services;
}

/**
 * Summarises every course a learner is enrolled in.
 *
 * @param userId - Learner.
 * @returns One summary per enrolled course still in the catalogue.
 */
export async function dashboardSummaries(userId: string): Promise<CourseSummary[]> {
  const { enrollments, progress } = learning();
  const catalog = getCatalog();
  const keys = await enrollments.listCourseKeys(userId);
  const summaries = await Promise.all(
    keys.map(async (key) =>
      summariseCourse(catalog, key, await progress.completedLessonKeys(userId, key)),
    ),
  );
  return summaries.filter((summary): summary is CourseSummary => summary !== null);
}
