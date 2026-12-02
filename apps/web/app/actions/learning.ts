'use server';
/**
 * Learning Server Actions: enrolment, lesson completion and saved code.
 * Built with `createAction`, so each one validates its input and requires a
 * signed-in, non-banned user.
 *
 * @packageDocumentation
 */
import { gradeQuiz, type QuizGrade } from '@tuxtorials/content';
import { runExercise, withRateLimit, type ExerciseResult, type RunError } from '@tuxtorials/runner';
import * as z from 'zod';

import { createAction } from '@/lib/actions';
import { getCatalog } from '@/lib/content/catalog';
import { summariseCourse } from '@/lib/learning/progress';
import { learning } from '@/lib/learning/service';
import { serverRegistry } from '@/lib/runner/server-registry';
import { services } from '@/lib/services';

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

/**
 * Marks a lesson completed and publishes the events (shared by the graders).
 *
 * @param userId - Learner.
 * @param key - Lesson key.
 * @param code - Code that passed, if any.
 */
async function completeAndPublish(userId: string, key: string, code?: string): Promise<void> {
  const lesson = getCatalog().lessons.get(key);
  if (!lesson) return;
  const { enrollments, progress, events } = learning();
  await enrollments.enroll(userId, lesson.courseKey);
  await progress.complete(userId, key, code);
  await events.publish('lesson.completed', { userId, lessonKey: key, courseKey: lesson.courseKey });
  const summary = summariseCourse(
    getCatalog(),
    lesson.courseKey,
    await progress.completedLessonKeys(userId, lesson.courseKey),
  );
  if (summary?.next === null)
    await events.publish('course.completed', { userId, courseKey: lesson.courseKey });
}

/** Grades a quiz on the server, records the attempt and completes the lesson when passed. */
export const gradeQuizAction = createAction({
  input: z.object({ lessonKey, answers: z.array(z.number().int().min(0)).max(100) }),
  handler: async ({ input, user }): Promise<QuizGrade> => {
    const lesson = getCatalog().lessons.get(input.lessonKey);
    if (!lesson?.quiz) throw new Error(`No quiz in ${input.lessonKey}`);
    const grade = gradeQuiz(lesson.quiz, input.answers);
    await learning().submissions.record({
      userId: user.id,
      lessonKey: input.lessonKey,
      runtime: 'quiz',
      code: JSON.stringify(input.answers),
      passed: grade.passed,
      result: grade,
    });
    if (grade.passed) await completeAndPublish(user.id, input.lessonKey);
    return grade;
  },
});

/**
 * Grades a sandbox exercise on the server with every test, hidden ones
 * included, records the submission and completes the lesson when it passes.
 */
export const submitExerciseAction = createAction({
  input: z.object({ lessonKey, code: z.string().max(200_000) }),
  handler: async ({
    input,
    user,
  }): Promise<{ ok: true; value: ExerciseResult } | { ok: false; error: RunError }> => {
    const lesson = getCatalog().lessons.get(input.lessonKey);
    if (!lesson?.exercise || !lesson.runtime) throw new Error(`No exercise in ${input.lessonKey}`);
    const runner = serverRegistry().resolve(lesson.runtime);
    if (!runner.ok) return runner;
    const result = await runExercise(withRateLimit(runner.value, services().runLimiter, user.id), {
      files: [{ name: lesson.exercise.filename ?? 'main', content: input.code }],
      tests: lesson.exercise.tests,
    });
    if (!result.ok) return result;
    await learning().submissions.record({
      userId: user.id,
      lessonKey: input.lessonKey,
      runtime: lesson.runtime,
      code: input.code,
      passed: result.value.passed,
      result: result.value,
    });
    if (result.value.passed) await completeAndPublish(user.id, input.lessonKey, input.code);
    return result;
  },
});
