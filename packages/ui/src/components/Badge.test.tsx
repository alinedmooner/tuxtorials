/**
 * Specification of the Badge component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './Badge.tsx';

describe('Badge', () => {
  it('renders a soft neutral label by default', () => {
    render(<Badge>Nuevo</Badge>);

    expect(screen.getByText('Nuevo').parentElement).toHaveClass(
      'al-badge',
      'al-badge--neutral',
      'al-badge--soft',
    );
  });

  it('adds a decorative status dot for dot and live badges', () => {
    const { container } = render(
      <Badge tone="success" live>
        Completado
      </Badge>,
    );

    expect(container.querySelector('.al-badge')).toHaveClass('al-badge--success', 'al-badge--live');
    expect(container.querySelector('.al-badge__dot')).toHaveAttribute('aria-hidden', 'true');
  });
});
