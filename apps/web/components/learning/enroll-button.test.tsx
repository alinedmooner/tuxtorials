/**
 * Specification of the course enrolment control.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { EnrollView } from './enroll-button';

describe('EnrollView', () => {
  it('invites anonymous visitors to sign in and come back', () => {
    render(
      <EnrollView
        state={{ kind: 'anonymous' }}
        courseHref="/cursos/go/fundamentos"
        onEnroll={() => {}}
      />,
    );

    expect(screen.getByRole('link', { name: 'Entra para guardar tu progreso' })).toHaveAttribute(
      'href',
      '/entrar?siguiente=%2Fcursos%2Fgo%2Ffundamentos',
    );
  });

  it('enrols signed-in learners', async () => {
    const onEnroll = vi.fn<() => void>();
    render(<EnrollView state={{ kind: 'available' }} courseHref="/c" onEnroll={onEnroll} />);

    await userEvent.click(screen.getByRole('button', { name: 'Inscribirme' }));
    expect(onEnroll).toHaveBeenCalledOnce();
  });

  it('shows progress once enrolled', () => {
    render(
      <EnrollView
        state={{ kind: 'enrolled', completed: 1, total: 4 }}
        courseHref="/c"
        onEnroll={() => {}}
      />,
    );

    expect(screen.getByRole('progressbar', { name: 'Progreso del curso' })).toHaveAttribute(
      'aria-valuenow',
      '25',
    );
    expect(screen.getByText('1 de 4 lecciones completadas.')).toBeInTheDocument();
  });
});
