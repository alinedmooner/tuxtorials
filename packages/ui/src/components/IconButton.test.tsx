/**
 * Specification of the IconButton component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IconButton } from './IconButton.tsx';

describe('IconButton', () => {
  it('uses the label as accessible name and tooltip', () => {
    render(<IconButton icon="copy" label="Copiar código" />);
    const button = screen.getByRole('button', { name: 'Copiar código' });

    expect(button).toHaveAttribute('title', 'Copiar código');
    expect(button).toHaveClass('al-btn', 'al-btn--icon', 'al-btn--ghost');
  });

  it('renders a link when href is set', () => {
    render(<IconButton icon="arrow-up-right" label="Abrir" href="/x" size="sm" />);

    expect(screen.getByRole('link', { name: 'Abrir' })).toHaveClass('al-btn--sm');
  });
});
