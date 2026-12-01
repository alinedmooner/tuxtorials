/**
 * Specification of the course outline.
 *
 * @packageDocumentation
 */
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CourseOutline } from './course-outline';

/** Minimal course shape used by the outline. */
const course = {
  key: 'go/fundamentos',
  title: 'Fundamentos de Go',
  modules: [
    {
      key: 'go/fundamentos/intro',
      title: 'Introducción',
      lessons: [
        { key: 'go/fundamentos/intro/hola', title: 'Hola, Go', type: 'ejercicio' as const },
        { key: 'go/fundamentos/intro/tipos', title: 'Tipos', type: 'lectura' as const },
      ],
    },
  ],
};

describe('CourseOutline', () => {
  it('lists modules and lessons as links inside a labelled navigation', () => {
    render(<CourseOutline course={course} />);
    const nav = screen.getByRole('navigation', { name: 'Temario de Fundamentos de Go' });

    expect(within(nav).getByText('Introducción')).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Hola, Go/ })).toHaveAttribute(
      'href',
      '/cursos/go/fundamentos/intro/hola',
    );
  });

  it('marks the current lesson', () => {
    render(<CourseOutline course={course} currentKey="go/fundamentos/intro/tipos" />);

    expect(screen.getByRole('link', { name: /Tipos/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Hola, Go/ })).not.toHaveAttribute('aria-current');
  });
});
