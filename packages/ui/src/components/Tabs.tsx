'use client';
/**
 * Tabs: an ARIA tab list with roving focus. Controlled through
 * `value`/`onChange` or uncontrolled with `defaultValue`. The panels are
 * rendered by the caller from the current value.
 *
 * @packageDocumentation
 */
import { useState, type CSSProperties, type KeyboardEvent } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon, type IconName } from './Icon.tsx';

/** A tab of {@link Tabs}. */
export interface TabItem {
  /** Stable id, reported by `onChange`. */
  id: string;
  /** Visible label. */
  label: string;
  /** Optional leading icon. */
  icon?: IconName;
  /** Optional mono counter after the label. */
  count?: number;
  /** Makes the tab unselectable and skipped by the keyboard. */
  disabled?: boolean;
}

/** Props of {@link Tabs}. */
export interface TabsProps {
  /** Tabs in display order. */
  items: TabItem[];
  /** Selected id (controlled). */
  value?: string;
  /** Initially selected id (uncontrolled). Defaults to the first tab. */
  defaultValue?: string;
  /** Called with the id of the newly selected tab. */
  onChange?: (id: string) => void;
  /** Underline (default) or segmented control. */
  variant?: 'underline' | 'segmented';
  /** Size scale. */
  size?: 'sm' | 'md';
  /** Accessible name of the tab list. */
  ariaLabel?: string;
  /**
   * Prefix for element ids. When set, tab `i` gets `${idPrefix}-tab-${i}` and
   * points at the panel `${idPrefix}-panel-${i}` with `aria-controls`.
   */
  idPrefix?: string;
  /** Extra class names. */
  className?: string;
  /** Inline styles. */
  style?: CSSProperties;
}

/**
 * Tab list with arrow-key navigation that skips disabled tabs and wraps.
 *
 * @param props - See {@link TabsProps}.
 * @returns A `role="tablist"` element.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'underline',
  size = 'md',
  ariaLabel,
  idPrefix,
  className,
  style,
}: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const current = value ?? inner;

  /**
   * Selects a tab and notifies the caller.
   *
   * @param id - Tab id.
   */
  const select = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  /**
   * Moves the selection and the focus with the arrow keys.
   *
   * @param event - Keyboard event of the focused tab.
   * @param id - Id of the focused tab.
   */
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const enabled = items.filter((item) => !item.disabled);
    const index = enabled.findIndex((item) => item.id === id);
    const step = event.key === 'ArrowRight' ? 1 : enabled.length - 1;
    const next = enabled[(index + step) % enabled.length];
    if (!next) return;
    select(next.id);
    event.currentTarget.parentElement
      ?.querySelector<HTMLElement>(`[data-tab="${next.id}"]`)
      ?.focus();
  };

  return (
    <div
      className={cx(
        'al-tabs',
        variant === 'segmented' && 'al-tabs--segmented',
        size === 'sm' && 'al-tabs--sm',
        className,
      )}
      role="tablist"
      aria-label={ariaLabel}
      style={style}
    >
      {items.map((item) => {
        const selected = item.id === current;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            data-tab={item.id}
            className="al-tab"
            id={idPrefix ? `${idPrefix}-tab-${item.id}` : undefined}
            aria-controls={idPrefix ? `${idPrefix}-panel-${item.id}` : undefined}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(item.id)}
            onKeyDown={(event) => onKeyDown(event, item.id)}
          >
            {item.icon ? <Icon name={item.icon} size={16} /> : null}
            {item.label}
            {item.count === undefined ? null : <span className="al-tab__count">{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
