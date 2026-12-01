/**
 * Specification of the Tabs component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Tabs } from './Tabs.tsx';

/** Tabs shared by the cases. */
const items = [
  { id: 'code', label: 'Código' },
  { id: 'output', label: 'Salida', count: 3 },
  { id: 'tests', label: 'Tests', disabled: true },
  { id: 'notes', label: 'Notas' },
];

describe('Tabs', () => {
  it('selects the first tab when uncontrolled', () => {
    render(<Tabs items={items} ariaLabel="Editor" />);

    expect(screen.getByRole('tablist', { name: 'Editor' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Código' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Código' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: /Salida/ })).toHaveAttribute('tabindex', '-1');
  });

  it('selects on click and reports the change', async () => {
    const onChange = vi.fn<(id: string) => void>();
    render(<Tabs items={items} onChange={onChange} />);

    await userEvent.click(screen.getByRole('tab', { name: /Salida/ }));
    expect(onChange).toHaveBeenCalledWith('output');
    expect(screen.getByRole('tab', { name: /Salida/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('moves with the arrow keys, skipping disabled tabs and wrapping', async () => {
    render(<Tabs items={items} defaultValue="output" />);

    screen.getByRole('tab', { name: /Salida/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Notas' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Código' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Notas' })).toHaveAttribute('aria-selected', 'true');
  });

  it('follows the controlled value', () => {
    render(<Tabs items={items} value="notes" />);

    expect(screen.getByRole('tab', { name: 'Notas' })).toHaveAttribute('aria-selected', 'true');
  });

  it('links each tab to its panel when an id prefix is given', () => {
    render(<Tabs items={items} idPrefix="editor" />);

    expect(screen.getByRole('tab', { name: 'Código' })).toHaveAttribute(
      'aria-controls',
      'editor-panel-code',
    );
    expect(screen.getByRole('tab', { name: 'Código' })).toHaveAttribute('id', 'editor-tab-code');
  });
});
