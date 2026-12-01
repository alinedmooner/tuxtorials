/**
 * Specification of the Card component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from './Card.tsx';

describe('Card', () => {
  it('composes eyebrow, title, description and meta', () => {
    const { container } = render(
      <Card
        eyebrow="Python · Básico"
        title="Fundamentos"
        description="Variables y tipos."
        meta="4 lecciones"
      />,
    );

    expect(container.firstChild).toHaveClass('al-card');
    expect(container.firstChild).not.toHaveClass('al-card--interactive');
    expect(screen.getByText('Python · Básico')).toHaveClass('al-card__eyebrow');
    expect(screen.getByText('Fundamentos')).toHaveClass('al-card__title');
    expect(screen.getByText('Variables y tipos.')).toHaveClass('al-card__desc');
    expect(screen.getByText('4 lecciones')).toHaveClass('al-card__meta');
  });

  it('becomes an interactive link with the brand arrow', () => {
    const { container } = render(<Card href="/cursos/python" title="Python" arrow />);

    expect(screen.getByRole('link')).toHaveClass('al-card--interactive');
    expect(container.querySelector('.al-card__arrow')).toHaveAttribute(
      'data-icon',
      'arrow-up-right',
    );
  });

  it('renders a semantic element through as', () => {
    render(<Card as="article" title="Rust" padding="lg" />);

    expect(screen.getByRole('article')).toHaveClass('al-card--pad-lg');
  });
});
