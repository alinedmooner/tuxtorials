/**
 * Learning service of the web app (Data Access Layer): repositories bound
 * to the shared database, the domain event bus, and the catalogue.
 *
 * @packageDocumentation
 */
import 'server-only';

import {
  EnrollmentRepository,
  ProgressRepository,
  schema,
  SubmissionRepository,
} from '@tuxtorials/db';
import { publicEnv } from '@tuxtorials/env/public';
import { eq } from 'drizzle-orm';

import { getCatalog } from '@/lib/content/catalog';
import { getDatabase } from '@/lib/db';
import { createEventBus, type EventBus } from '@/lib/events/bus';
import { registerSubscribers } from '@/lib/events/subscribers';
import { services as adapters } from '@/lib/services';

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
    const { email, analytics } = adapters();
    registerSubscribers(services.events, {
      email,
      analytics,
      appUrl: publicEnv.NEXT_PUBLIC_APP_URL,
      findUser: async (id) => {
        const [user] = await db
          .select({ id: schema.user.id, name: schema.user.name, email: schema.user.email })
          .from(schema.user)
          .where(eq(schema.user.id, id))
          .limit(1);
        return user ?? null;
      },
      courseTitle: (key) => getCatalog().courses.get(key)?.title ?? key,
      // Certificates come in a later step; until then the course page is the proof.
      certificateUrl: async (_userId, courseKey) =>
        `${publicEnv.NEXT_PUBLIC_APP_URL}/cursos/${courseKey}`,
    });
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
