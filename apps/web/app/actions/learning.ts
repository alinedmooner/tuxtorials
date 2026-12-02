'use server';
/**
 * Learning Server Actions: enrolment, lesson completion and saved code.
 * Built with `createAction`, so each one validates its input and requires a
 * signed-in, non-banned user.
 *
 * @packageDocumentation
 */
import * as z from 'zod';

import { createAction } from '@/lib/actions';
import { getCatalog } from '@/lib/content/catalog';
import { summariseCourse } from '@/lib/learning/progress';
import { learning } from '@/lib/learning/service';

/** A course key as `track/course`. */
const courseKey = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/);
/** A lesson key as `track/course/module/lesson`. */
const lessonKey = z.string().regex(/^[a-z0-9-]+(\/[a-z0-9-]+){3}$/);

/** Enrols the learner and returns their progress in the course. */
export const enrollAction = createAction({
  input: z.object({ courseKey }),
  handler: async ({ input, user }) => {
    const { enrollments, progress, events } = learning();
    await enrollments.enroll(user.id, input.courseKey);
    await events.publish('course.enrolled', { userId: user.id, courseKey: input.courseKey });
    return progress.courseProgress(user.id, input.courseKey);
  },
});

/** Reads whether the learner is enrolled and their progress. */
export const getCourseStateAction = createAction({
  input: z.object({ courseKey }),
  handler: async ({ input, user }) => {
    const { enrollments, progress } = learning();
    const [enrolled, counts] = await Promise.all([
      enrollments.isEnrolled(user.id, input.courseKey),
      progress.courseProgress(user.id, input.courseKey),
    ]);
    return { enrolled, ...counts };
  },
});

/** Reads which lessons of a course the learner completed. */
export const getCompletedLessonsAction = createAction({
  input: z.object({ courseKey }),
  handler: async ({ input, user }) =>
    learning().progress.completedLessonKeys(user.id, input.courseKey),
});

/**
 * Marks a lesson as completed (enrolling the learner if needed) and
 * publishes the completion events.
 */
export const completeLessonAction = createAction({
  input: z.object({ lessonKey, code: z.string().max(100_000).optional() }),
  handler: async ({ input, user }) => {
    const lesson = getCatalog().lessons.get(input.lessonKey);
    if (!lesson) throw new Error(`Unknown lesson ${input.lessonKey}`);
    const { enrollments, progress, events } = learning();
    await enrollments.enroll(user.id, lesson.courseKey);
    await progress.complete(user.id, input.lessonKey, input.code);
    await events.publish('lesson.completed', {
      userId: user.id,
      lessonKey: input.lessonKey,
      courseKey: lesson.courseKey,
    });
    const summary = summariseCourse(
      getCatalog(),
      lesson.courseKey,
      await progress.completedLessonKeys(user.id, lesson.courseKey),
    );
    if (summary && summary.next === null) {
      await events.publish('course.completed', { userId: user.id, courseKey: lesson.courseKey });
    }
    return summary;
  },
});
