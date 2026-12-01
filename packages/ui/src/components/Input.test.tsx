/**
 * Specification of the Input component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Input } from './Input.tsx';

describe('Input', () => {
  it('links the visible label to the field', () => {
    render(<Input label="Correo" type="email" />);

    expect(screen.getByLabelText('Correo')).toHaveAttribute('type', 'email');
  });

  it('marks optional fields instead of starring required ones', () => {
    render(<Input label="Nombre" optional />);

    expect(screen.getByText('Opcional')).toBeInTheDocument();
  });

  it('describes the field with its helper text', () => {
    render(<Input label="Usuario" helper="Una palabra basta." />);

    expect(screen.getByLabelText('Usuario')).toHaveAccessibleDescription('Una palabra basta.');
  });

  it('announces errors and marks the field invalid', () => {
    const { container } = render(
      <Input label="Correo" helper="Ignorado" error="Ese correo no parece válido." />,
    );
    const field = screen.getByLabelText('Correo');

    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Ese correo no parece válido.');
    expect(screen.getByRole('alert')).toHaveTextContent('Ese correo no parece válido.');
    expect(container.querySelector('.al-control')).toHaveClass('al-control--error');
  });

  it('renders a textarea when multiline', () => {
    render(<Input label="Mensaje" multiline rows={5} />);

    expect(screen.getByLabelText('Mensaje').tagName).toBe('TEXTAREA');
  });

  it('renders icon affixes', () => {
    const { container } = render(<Input label="Buscar" prefix="search" />);

    expect(container.querySelector('.al-control__affix [data-icon="search"]')).toBeInTheDocument();
  });
});
