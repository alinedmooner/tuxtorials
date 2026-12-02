/**
 * Quizzes: graded on the server. Answers and explanations stay there; the
 * browser only receives prompts and options ({@link publicQuiz}).
 *
 * @packageDocumentation
 */
import * as z from 'zod';

/** One multiple-choice question. */
export const quizQuestionSchema = z
  .object({
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2),
    /** Index of the correct option. */
    answer: z.number().int().min(0),
    /** Shown after answering. */
    explanation: z.string().min(1),
  })
  .refine((question) => question.answer < question.options.length, {
    message: 'answer must point to one of the options',
    path: ['answer'],
  });

/** A quiz. */
export const quizSchema = z.object({
  /** Minimum score to pass, in percent. */
  passPercent: z.number().int().min(1).max(100).default(70),
  questions: z.array(quizQuestionSchema).min(1),
});

/** A parsed quiz. */
export type Quiz = z.output<typeof quizSchema>;

/** What the browser may see of a quiz. */
export interface PublicQuiz {
  /** Prompts and options, without answers. */
  questions: { prompt: string; options: string[] }[];
}

/** Result of grading a quiz. */
export interface QuizGrade {
  /** Correct answers. */
  correct: number;
  /** Questions. */
  total: number;
  /** Rounded score. */
  percent: number;
  /** Whether the score reaches the pass mark. */
  passed: boolean;
  /** Per-question verdict and explanation. */
  questions: { correct: boolean; explanation: string }[];
}

/**
 * Removes answers and explanations.
 *
 * @param quiz - Full quiz.
 * @returns What can be sent to the browser.
 */
export function publicQuiz(quiz: Pick<Quiz, 'questions'>): PublicQuiz {
  return { questions: quiz.questions.map(({ prompt, options }) => ({ prompt, options })) };
}

/**
 * Grades answers.
 *
 * @param quiz - Full quiz.
 * @param answers - Chosen option per question (missing answers are wrong).
 * @returns The grade.
 */
export function gradeQuiz(
  quiz: Pick<Quiz, 'questions' | 'passPercent'>,
  answers: readonly (number | null)[],
): QuizGrade {
  const questions = quiz.questions.map((question, index) => ({
    correct: answers[index] === question.answer,
    explanation: question.explanation,
  }));
  const correct = questions.filter((question) => question.correct).length;
  const percent = Math.round((correct / quiz.questions.length) * 100);
  return {
    correct,
    total: quiz.questions.length,
    percent,
    passed: percent >= quiz.passPercent,
    questions,
  };
}
