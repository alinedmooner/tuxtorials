'use client';
/**
 * Quiz: one radio group per question, graded on the server. The browser
 * never receives the answers.
 *
 * @packageDocumentation
 */
import type { PublicQuiz, QuizGrade } from '@tuxtorials/content';
import { Badge, Button, Radio } from '@tuxtorials/ui';
import { useState, useTransition } from 'react';

import styles from './quiz-view.module.css';

/** Sends the answers; resolves with the grade or an error message. */
export type SubmitQuiz = (
  answers: number[],
) => Promise<{ ok: true; grade: QuizGrade } | { ok: false; message: string }>;

/**
 * Quiz form and result.
 *
 * @param props - Component props.
 * @param props.quiz - Prompts and options.
 * @param props.submit - Grades the answers on the server.
 * @returns The quiz.
 */
export function QuizView({ quiz, submit }: { quiz: PublicQuiz; submit: SubmitQuiz }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [grade, setGrade] = useState<QuizGrade | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  /** Validates and submits the answers. */
  const onSubmit = () => {
    if (answers.some((answer) => answer === null)) {
      setError('Responde a todas las preguntas.');
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await submit(answers as number[]);
      if (result.ok) setGrade(result.grade);
      else setError(result.message);
    });
  };

  return (
    <form
      className={styles.quiz}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {quiz.questions.map((question, index) => (
        <fieldset key={question.prompt} className={styles.question}>
          <legend>
            {index + 1}. {question.prompt}
          </legend>
          {question.options.map((option, optionIndex) => (
            <Radio
              key={option}
              name={`pregunta-${index}`}
              label={option}
              checked={answers[index] === optionIndex}
              onChange={() =>
                setAnswers((current) =>
                  current.map((value, i) => (i === index ? optionIndex : value)),
                )
              }
            />
          ))}
          {grade ? (
            <p className={styles.feedback}>
              <Badge tone={grade.questions[index]?.correct ? 'success' : 'danger'} dot size="sm">
                {grade.questions[index]?.correct ? 'Correcta' : 'Incorrecta'}
              </Badge>{' '}
              {grade.questions[index]?.explanation}
            </p>
          ) : null}
        </fieldset>
      ))}
      {error ? (
        <p role="alert" className="al-field__help al-field__help--error">
          {error}
        </p>
      ) : null}
      <div aria-live="polite">
        {grade ? (
          <p className={grade.passed ? styles.passed : styles.failed}>
            {grade.correct} de {grade.total} correctas · {grade.percent} %.{' '}
            {grade.passed ? 'Cuestionario aprobado.' : 'Te falta un poco para aprobar.'}
          </p>
        ) : null}
      </div>
      <Button type="submit" loading={pending}>
        Comprobar respuestas
      </Button>
    </form>
  );
}
