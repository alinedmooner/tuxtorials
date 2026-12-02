'use client';
/**
 * Quiz bound to the grading Server Action.
 *
 * @packageDocumentation
 */
import type { PublicQuiz } from '@tuxtorials/content';

import { gradeQuizAction } from '@/app/actions/learning';

import { QuizView } from './quiz-view';

/**
 * Lesson quiz.
 *
 * @param props - Component props.
 * @param props.lessonKey - Lesson key.
 * @param props.quiz - Public quiz (no answers).
 * @returns The quiz.
 */
export function Quiz({ lessonKey, quiz }: { lessonKey: string; quiz: PublicQuiz }) {
  return (
    <QuizView
      quiz={quiz}
      submit={async (answers) => {
        const result = await gradeQuizAction({ lessonKey, answers });
        if (!result.ok) return { ok: false, message: result.error.message };
        if (result.data.passed) {
          window.dispatchEvent(
            new CustomEvent('tuxtorials:lesson-completed', { detail: lessonKey }),
          );
        }
        return { ok: true, grade: result.data };
      }}
    />
  );
}
