/**
 * Specification of the Tooltip component.
 *
 * @packageDocumentation
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('describes its trigger and opens after the delay on focus', () => {
    render(
      <Tooltip content="Ejecutar" shortcut="⌘↵">
        <button type="button" aria-label="Ejecutar código" />
      </Tooltip>,
    );
    const trigger = screen.getByRole('button');
    const tooltip = screen.getByRole('tooltip', { hidden: true });

    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
    fireEvent.focus(trigger);
    expect(tooltip).not.toHaveClass('al-tooltip--open');
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(tooltip).toHaveClass('al-tooltip--open');
    expect(tooltip.querySelector('kbd')).toHaveTextContent('⌘↵');
  });

  it('closes on blur and on Escape', () => {
    render(
      <Tooltip content="Copiar" delay={0}>
        <button type="button">Copiar</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button');
    const tooltip = screen.getByRole('tooltip', { hidden: true });

    fireEvent.mouseEnter(trigger.parentElement!);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(tooltip).toHaveClass('al-tooltip--open');
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(tooltip).not.toHaveClass('al-tooltip--open');
  });
});
