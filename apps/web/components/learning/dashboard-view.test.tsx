/**
 * Specification of the learner dashboard view.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DashboardView } from './dashboard-view';

describe('DashboardView', () => {
  it('lists enrolled courses with progress and a link to continue', () => {
    render(
      <DashboardView
        name="Ada"
        courses={[
          {
            courseKey: 'go/fundamentos',
            title: 'Fundamentos de Go',
            completed: 1,
            total: 3,
            percent: 33,
            next: { key: 'go/fundamentos/intro/tipos', title: 'Tipos' },
          },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hola, Ada.');
    expect(
      screen.getByRole('progressbar', { name: 'Progreso en Fundamentos de Go' }),
    ).toHaveAttribute('aria-valuenow', '33');
    expect(screen.getByRole('link', { name: /Continuar.*Tipos/ })).toHaveAttribute(
      'href',
      '/cursos/go/fundamentos/intro/tipos',
    );
  });

  it('points to the catalogue when there are no courses yet', () => {
    render(<DashboardView name="Ada" courses={[]} />);

    expect(screen.getByText('Todavía no te has inscrito en ningún curso.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver cursos' })).toHaveAttribute('href', '/cursos');
  });

  it('celebrates finished courses without a continue link', () => {
    render(
      <DashboardView
        name="Ada"
        courses={[
          { courseKey: 'go/f', title: 'Go', completed: 2, total: 2, percent: 100, next: null },
        ]}
      />,
    );

    expect(screen.getByText('Curso completado.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Continuar/ })).toBeNull();
  });
});
