/**
 * Side effects of the learning events (Observer subscribers): analytics for
 * every event, and a congratulation email when a course is completed.
 *
 * @packageDocumentation
 */
import type { Analytics } from '@tuxtorials/analytics';
import { courseCompletedEmail, type EmailSender } from '@tuxtorials/email';

import type { EventBus, EventName } from './bus';

/** Dependencies of the subscribers. */
export interface SubscriberDependencies {
  /** Analytics adapter. */
  analytics: Analytics;
  /** Email adapter. */
  email: EmailSender;
  /** Origin of the app, for links in emails. */
  appUrl: string;
  /** Finds a learner's name and address. */
  findUser: (id: string) => Promise<{ id: string; name: string; email: string } | null>;
  /** Title of a course. */
  courseTitle: (courseKey: string) => string;
  /** Public certificate URL of a completed course. */
  certificateUrl: (userId: string, courseKey: string) => Promise<string>;
}

/** Events forwarded to analytics. */
const TRACKED: EventName[] = ['course.enrolled', 'lesson.completed', 'course.completed'];

/**
 * Subscribes the side effects to the bus.
 *
 * @param bus - Domain event bus.
 * @param dependencies - Adapters and lookups.
 */
export function registerSubscribers(bus: EventBus, dependencies: SubscriberDependencies): void {
  for (const name of TRACKED) {
    bus.subscribe(name, async ({ userId, ...properties }) => {
      await dependencies.analytics.track({ name, distinctId: userId, properties });
    });
  }

  bus.subscribe('course.completed', async ({ userId, courseKey }) => {
    const user = await dependencies.findUser(userId);
    if (!user) return;
    await dependencies.email.send({
      to: user.email,
      ...courseCompletedEmail({
        name: user.name,
        courseTitle: dependencies.courseTitle(courseKey),
        certificateUrl: await dependencies.certificateUrl(userId, courseKey),
      }),
    });
  });
}
