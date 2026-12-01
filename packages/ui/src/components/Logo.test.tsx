/**
 * Specification of the Logo and LogoMark components.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Logo, LogoMark } from './Logo.tsx';

describe('LogoMark', () => {
  it('draws three dots on the rising diagonal inside a 4x4 frame', () => {
    const { container } = render(<LogoMark size={48} />);
    const svg = container.querySelector('svg')!;
    const centres = [...svg.querySelectorAll('circle')].map((c) => [
      c.getAttribute('cx'),
      c.getAttribute('cy'),
    ]);

    expect(svg).toHaveAttribute('viewBox', '0 0 4 4');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(centres).toEqual([
      ['1', '3'],
      ['2', '2'],
      ['3', '1'],
    ]);
  });

  it('drops the clear-space frame when asked', () => {
    const { container } = render(<LogoMark frame={false} />);

    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 3 3');
  });
});

describe('Logo', () => {
  it('renders the tuxtorials lockup as a home link', () => {
    render(<Logo href="/" />);
    const link = screen.getByRole('link', { name: 'tuxtorials' });

    expect(link).toHaveAttribute('href', '/');
    expect(link.querySelector('.al-logo__word')).toHaveTextContent('tuxtorials');
    expect(link.querySelector('svg')).toBeInTheDocument();
  });

  it('derives the wordmark size and gap from the frame size', () => {
    const { container } = render(<Logo size={40} />);
    const logo = container.querySelector('.al-logo') as HTMLElement;

    expect(logo.style.getPropertyValue('--logo-fs')).toBe('29px');
    expect(logo.style.getPropertyValue('--logo-gap')).toBe('12px');
  });

  it('renders only the mark or only the wordmark', () => {
    const { container, rerender } = render(<Logo variant="mark" />);
    expect(container.querySelector('.al-logo__word')).toBeNull();

    rerender(<Logo variant="wordmark" />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
