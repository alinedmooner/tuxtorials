/**
 * Specification of the Logo and LogoMark components.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Logo, LogoMark } from './Logo.tsx';

describe('LogoMark', () => {
  it('draws the tuxtorials mark: a penguin whose beak is a prompt chevron', () => {
    const { container } = render(<LogoMark size={48} />);
    const svg = container.querySelector('svg')!;

    expect(svg).toHaveAttribute('viewBox', '0 0 4 4');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('[data-part="body"]')).toHaveAttribute('fill-rule', 'evenodd');
    expect(svg.querySelector('[data-part="prompt"]')).toHaveAttribute('stroke', 'currentColor');
  });

  it('is not the Alined Labs mark (three dots on a diagonal)', () => {
    const { container } = render(<LogoMark />);

    expect(container.querySelectorAll('circle')).toHaveLength(0);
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
