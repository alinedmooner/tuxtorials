/**
 * Specification of the breadcrumbs.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Breadcrumbs } from './breadcrumbs';

describe('Breadcrumbs', () => {
  it('links every ancestor and marks the current page', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Cursos', href: '/cursos' },
          { label: 'Python', href: '/cursos/python' },
          { label: 'Hola, mundo' },
        ]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Ruta' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Python' })).toHaveAttribute('href', '/cursos/python');
    expect(screen.getByText('Hola, mundo')).toHaveAttribute('aria-current', 'page');
  });
});
