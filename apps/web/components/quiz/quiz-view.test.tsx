/**
 * Specification of the quiz view.
 *
 * @packageDocumentation
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { QuizView, type SubmitQuiz } from './quiz-view';

/** Public quiz (no answers). */
const quiz = {
  questions: [
    { prompt: '¿Qué tipo tiene True?', options: ['str', 'bool'] },
    { prompt: '¿Cómo se marcan los bloques?', options: ['Llaves', 'Sangría'] },
  ],
};

describe('QuizView', () => {
  it('asks each question as a labelled radio group', () => {
    render(<QuizView quiz={quiz} submit={async () => ({ ok: false, message: '' })} />);

    const first = screen.getByRole('group', { name: '1. ¿Qué tipo tiene True?' });
    expect(within(first).getAllByRole('radio')).toHaveLength(2);
  });

  it('sends the chosen options and shows the grade with explanations', async () => {
    const submit = vi.fn<SubmitQuiz>(async () => ({
      ok: true,
      grade: {
        correct: 1,
        total: 2,
        percent: 50,
        passed: false,
        questions: [
          { correct: true, explanation: 'Es booleano.' },
          { correct: false, explanation: 'La sangría es sintaxis.' },
        ],
      },
    }));
    const user = userEvent.setup();
    render(<QuizView quiz={quiz} submit={submit} />);

    await user.click(screen.getByRole('radio', { name: 'bool' }));
    await user.click(screen.getByRole('radio', { name: 'Llaves' }));
    await user.click(screen.getByRole('button', { name: 'Comprobar respuestas' }));

    expect(submit).toHaveBeenCalledWith([1, 0]);
    expect(
      await screen.findByText('1 de 2 correctas · 50 %. Te falta un poco para aprobar.'),
    ).toBeInTheDocument();
    expect(screen.getByText('La sangría es sintaxis.')).toBeInTheDocument();
  });

  it('requires an answer to every question', async () => {
    const submit = vi.fn<SubmitQuiz>();
    const user = userEvent.setup();
    render(<QuizView quiz={quiz} submit={submit} />);

    await user.click(screen.getByRole('button', { name: 'Comprobar respuestas' }));

    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Responde a todas las preguntas.');
  });

  it('shows server errors such as needing to sign in', async () => {
    const user = userEvent.setup();
    render(
      <QuizView
        quiz={quiz}
        submit={async () => ({ ok: false, message: 'Inicia sesión para continuar.' })}
      />,
    );
    await user.click(screen.getByRole('radio', { name: 'bool' }));
    await user.click(screen.getByRole('radio', { name: 'Sangría' }));
    await user.click(screen.getByRole('button', { name: 'Comprobar respuestas' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Inicia sesión para continuar.');
  });
});
