/**
 * Specification of the Loader component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Loader } from './Loader.tsx';

describe('Loader', () => {
  it('announces a status with a Spanish default label', () => {
    render(<Loader />);

    expect(screen.getByRole('status', { name: 'Cargando' })).toHaveClass('al-loader');
  });

  it('draws the three dots of the mark in sequence', () => {
    const { container } = render(<Loader label="Ejecutando" size={24} />);
    const dots = container.querySelectorAll('.al-loader__dot');

    expect(dots).toHaveLength(3);
    expect([...dots].map((dot) => (dot as SVGElement).style.animationDelay)).toEqual([
      '0s',
      '0.15s',
      '0.3s',
    ]);
    expect(screen.getByRole('status', { name: 'Ejecutando' })).toHaveAttribute('width', '24');
  });
});
