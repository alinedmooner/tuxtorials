/**
 * Specification of the site header.
 *
 * @packageDocumentation
 */
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SiteHeader } from './site-header';

// The menu reads the session over HTTP; the header test only checks layout.
vi.mock('./auth/user-menu', () => ({ UserMenu: () => null }));

describe('SiteHeader', () => {
  it('links the logo home and exposes the main navigation', () => {
    render(<SiteHeader />);

    expect(screen.getByRole('link', { name: 'tuxtorials' })).toHaveAttribute('href', '/');
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(within(nav).getByRole('link', { name: 'Cursos' })).toHaveAttribute('href', '/cursos');
    expect(screen.getByRole('button', { name: /Activar tema/ })).toBeInTheDocument();
  });
});
