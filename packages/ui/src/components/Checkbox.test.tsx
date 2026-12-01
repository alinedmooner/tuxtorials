/**
 * Specification of the Checkbox, Radio and Switch components.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Checkbox } from './Checkbox.tsx';
import { Radio } from './Radio.tsx';
import { Switch } from './Switch.tsx';

describe('Checkbox', () => {
  it('toggles when its label is clicked', async () => {
    render(<Checkbox label="Recordarme" />);

    await userEvent.click(screen.getByText('Recordarme'));
    expect(screen.getByRole('checkbox', { name: 'Recordarme' })).toBeChecked();
  });

  it('reflects the indeterminate state on the input', () => {
    render(<Checkbox label="Todos" indeterminate />);

    expect((screen.getByRole('checkbox') as HTMLInputElement).indeterminate).toBe(true);
  });
});

describe('Radio', () => {
  it('groups options by name', async () => {
    render(
      <>
        <Radio name="nivel" value="basico" label="Básico" />
        <Radio name="nivel" value="avanzado" label="Avanzado" />
      </>,
    );

    await userEvent.click(screen.getByText('Avanzado'));
    expect(screen.getByRole('radio', { name: 'Avanzado' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Básico' })).not.toBeChecked();
  });
});

describe('Switch', () => {
  it('exposes the switch role', async () => {
    render(<Switch label="Tema oscuro" size="sm" />);
    const control = screen.getByRole('switch', { name: 'Tema oscuro' });

    await userEvent.click(control);
    expect(control).toBeChecked();
    expect(control.closest('.al-switch')).toHaveClass('al-switch--sm');
  });
});
