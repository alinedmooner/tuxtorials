/**
 * Specification of the Icon component.
 *
 * @packageDocumentation
 */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Icon, iconNames } from './Icon.tsx';

describe('Icon', () => {
  it('renders a decorative Lucide svg with the brand stroke width', () => {
    const { container } = render(<Icon name="arrow-up-right" />);
    const svg = container.querySelector('svg')!;

    expect(svg).toHaveClass('al-icon');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('stroke-width', '1.5');
    expect(svg).toHaveAttribute('width', '16');
    expect(svg).toHaveAttribute('data-icon', 'arrow-up-right');
  });

  it('becomes an image with an accessible name when given a title', () => {
    const { getByRole } = render(<Icon name="search" title="Buscar" size={20} />);

    expect(getByRole('img', { name: 'Buscar' })).toHaveAttribute('width', '20');
  });

  it('exposes the preferred vocabulary of the design system', () => {
    for (const name of [
      'arrow-up-right',
      'arrow-right',
      'x',
      'check',
      'chevron-down',
      'sun',
      'moon',
    ]) {
      expect(iconNames).toContain(name);
    }
  });
});
