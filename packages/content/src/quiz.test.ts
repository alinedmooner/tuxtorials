/**
 * Specification of quiz schemas and grading.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { gradeQuiz, publicQuiz } from './quiz.ts';
import { lessonFrontmatterSchema } from './schemas.ts';

/** A two-question quiz. */
const quiz = {
  passPercent: 50,
  questions: [
    {
      prompt: '¿Qué imprime print(1 + 1)?',
      options: ['11', '2'],
      answer: 1,
      explanation: 'Suma enteros.',
    },
    {
      prompt: '¿Qué tipo tiene "hola"?',
      options: ['str', 'int', 'bool'],
      answer: 0,
      explanation: 'Es texto.',
    },
  ],
};

describe('quiz lessons', () => {
  it('require a quiz in the frontmatter', () => {
    const base = {
      title: 'Repaso',
      description: 'R.',
      duration: 5,
      type: 'quiz',
      updatedAt: '2026-12-01',
    };

    expect(lessonFrontmatterSchema.safeParse(base).success).toBe(false);
    expect(lessonFrontmatterSchema.safeParse({ ...base, quiz }).success).toBe(true);
  });

  it('reject answers that point outside the options', () => {
    const broken = {
      ...quiz,
      questions: [{ prompt: 'P', options: ['a'], answer: 3, explanation: 'E' }],
    };
    const base = {
      title: 'R',
      description: 'R.',
      duration: 5,
      type: 'quiz',
      updatedAt: '2026-12-01',
    };

    expect(lessonFrontmatterSchema.safeParse({ ...base, quiz: broken }).success).toBe(false);
  });
});

describe('gradeQuiz', () => {
  it('scores answers and explains each question', () => {
    expect(gradeQuiz(quiz, [1, 2])).toEqual({
      correct: 1,
      total: 2,
      percent: 50,
      passed: true,
      questions: [
        { correct: true, explanation: 'Suma enteros.' },
        { correct: false, explanation: 'Es texto.' },
      ],
    });
  });

  it('fails below the pass mark and counts missing answers as wrong', () => {
    expect(gradeQuiz({ ...quiz, passPercent: 70 }, [1]).passed).toBe(false);
  });
});

describe('publicQuiz', () => {
  it('strips answers and explanations before the quiz reaches the browser', () => {
    expect(publicQuiz(quiz)).toEqual({
      questions: [
        { prompt: '¿Qué imprime print(1 + 1)?', options: ['11', '2'] },
        { prompt: '¿Qué tipo tiene "hola"?', options: ['str', 'int', 'bool'] },
      ],
    });
  });
});
