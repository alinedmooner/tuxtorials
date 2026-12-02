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

  it('draws a prompt with a blinking cursor', () => {
    const { container } = render(<Loader label="Ejecutando" size={24} />);

    expect(container.querySelector('.al-loader__prompt')).toBeInTheDocument();
    expect(container.querySelector('.al-loader__cursor')).toBeInTheDocument();
    expect(container.querySelectorAll('.al-loader__dot')).toHaveLength(0);
    expect(screen.getByRole('status', { name: 'Ejecutando' })).toHaveAttribute('width', '24');
  });
});
