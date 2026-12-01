/**
 * Specification of the theme toggle.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('switches between light and dark and names the next action', async () => {
    document.documentElement.dataset['theme'] = 'light';
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: 'Activar tema oscuro' }));
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(screen.getByRole('button', { name: 'Activar tema claro' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Activar tema claro' }));
    expect(document.documentElement.dataset['theme']).toBe('light');
  });
});
