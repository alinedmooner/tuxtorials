/**
 * Specification of the home page view.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { HomeView } from './home-view';

/** Two tracks, enough to check the list. */
const tracks = [
  { slug: 'python', title: 'Python', description: 'P.' },
  { slug: 'rust', title: 'Rust', description: 'R.' },
];

describe('HomeView', () => {
  it('says what tuxtorials is with one h1 and one primary action', () => {
    render(<HomeView tracks={tracks} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Ver cursos' })).toHaveAttribute('href', '/cursos');
  });

  it('links every track to its page', () => {
    render(<HomeView tracks={tracks} />);

    expect(screen.getByRole('link', { name: /Python/ })).toHaveAttribute('href', '/cursos/python');
    expect(screen.getByRole('link', { name: /Rust/ })).toHaveAttribute('href', '/cursos/rust');
  });
});
