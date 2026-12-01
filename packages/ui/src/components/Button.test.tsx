/**
 * Specification of the Button component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button.tsx';

describe('Button', () => {
  it('renders a primary medium button by default', () => {
    render(<Button>Empezar curso</Button>);
    const button = screen.getByRole('button', { name: 'Empezar curso' });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('al-btn', 'al-btn--primary');
    expect(button).not.toHaveClass('al-btn--md');
  });

  it('applies variant, size and full width modifiers', () => {
    render(
      <Button variant="secondary" size="lg" fullWidth>
        Ver cursos
      </Button>,
    );

    expect(screen.getByRole('button')).toHaveClass(
      'al-btn--secondary',
      'al-btn--lg',
      'al-btn--full',
    );
  });

  it('renders a link when href is set', () => {
    render(<Button href="/cursos">Ver cursos</Button>);

    expect(screen.getByRole('link', { name: 'Ver cursos' })).toHaveAttribute('href', '/cursos');
  });

  it('places the icon before or after the label', () => {
    const { container, rerender } = render(<Button icon="arrow-right">Siguiente</Button>);
    expect(container.querySelector('.al-icon--lead')).toBeInTheDocument();

    rerender(
      <Button icon="arrow-right" iconPosition="right">
        Siguiente
      </Button>,
    );
    expect(container.querySelector('.al-icon--trail')).toBeInTheDocument();
  });

  it('is busy and disabled while loading', async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Button loading onClick={onClick}>
        Enviar
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Enviar/ });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toBeInTheDocument();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn<() => void>();
    render(<Button onClick={onClick}>Ejecutar</Button>);

    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
