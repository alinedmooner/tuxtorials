/**
 * Specification of the previous/next lesson links.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LessonPager } from './lesson-pager';

describe('LessonPager', () => {
  it('links the previous and next lessons', () => {
    render(
      <LessonPager
        previous={{ key: 'rust/f/a/uno', title: 'Uno' }}
        next={{ key: 'rust/f/b/tres', title: 'Tres' }}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Lecciones' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Anterior.*Uno/ })).toHaveAttribute(
      'href',
      '/cursos/rust/f/a/uno',
    );
    expect(screen.getByRole('link', { name: /Siguiente.*Tres/ })).toHaveAttribute(
      'href',
      '/cursos/rust/f/b/tres',
    );
  });

  it('omits the missing side', () => {
    render(<LessonPager previous={null} next={{ key: 'rust/f/a/dos', title: 'Dos' }} />);

    expect(screen.queryByRole('link', { name: /Anterior/ })).toBeNull();
  });
});
