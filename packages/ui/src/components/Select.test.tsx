/**
 * Specification of the Select component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Select } from './Select.tsx';

/** Options shared by the cases. */
const options = [
  { value: 'python', label: 'Python' },
  { value: 'rust', label: 'Rust' },
  { value: 'java', label: 'Java', disabled: true },
];

describe('Select', () => {
  it('renders a labelled native select with its options', () => {
    render(<Select label="Temario" options={options} />);
    const select = screen.getByLabelText('Temario');

    expect(select.tagName).toBe('SELECT');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('option', { name: 'Java' })).toBeDisabled();
  });

  it('starts on a disabled placeholder when uncontrolled', () => {
    render(<Select label="Temario" options={options} placeholder="Elige uno" />);

    expect(screen.getByLabelText('Temario')).toHaveValue('');
  });

  it('lets the user pick an option', async () => {
    render(<Select label="Temario" options={options} />);

    await userEvent.selectOptions(screen.getByLabelText('Temario'), 'rust');
    expect(screen.getByLabelText('Temario')).toHaveValue('rust');
  });

  it('describes errors', () => {
    render(<Select label="Temario" options={options} error="Elige un temario." />);

    expect(screen.getByLabelText('Temario')).toHaveAccessibleDescription('Elige un temario.');
  });
});
