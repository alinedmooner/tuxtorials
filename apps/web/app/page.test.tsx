/**
 * Specification of the home page.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HomePage from './page';

describe('HomePage', () => {
  it('says what tuxtorials is with one h1 and one primary action', () => {
    render(<HomePage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Ver cursos' })).toHaveAttribute('href', '/cursos');
  });

  it('lists the six tracks', () => {
    render(<HomePage />);

    for (const track of ['Java', 'TypeScript', 'Python', 'Go', 'Rust', 'Linux']) {
      expect(screen.getByText(track)).toBeInTheDocument();
    }
  });
});
