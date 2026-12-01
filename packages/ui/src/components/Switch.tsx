/**
 * Switch: on/off toggle for settings that apply immediately. Inside forms use
 * {@link Checkbox} instead.
 *
 * @packageDocumentation
 */
import type { InputHTMLAttributes, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';

/** Props of {@link Switch}. */
export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Visible label. */
  label?: ReactNode;
  /** Secondary line under the label. */
  description?: ReactNode;
  /** Size scale. */
  size?: 'sm' | 'md';
}

/**
 * Labelled switch, a checkbox with `role="switch"`.
 *
 * @param props - See {@link SwitchProps}.
 * @returns A `<label>` wrapping the native input.
 */
export function Switch({
  label,
  description,
  size = 'md',
  disabled = false,
  className,
  style,
  ...rest
}: SwitchProps) {
  return (
    <label
      className={cx(
        'al-switch',
        size === 'sm' && 'al-switch--sm',
        disabled && 'al-switch--disabled',
        className,
      )}
      style={style}
    >
      {/* oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- a native checkbox exposes its checked state to the switch role; aria-checked would duplicate it and go stale when uncontrolled. */}
      <input type="checkbox" role="switch" disabled={disabled} {...rest} />
      <span className="al-switch__track" aria-hidden="true">
        <span className="al-switch__thumb" />
      </span>
      {label ? <span className="al-switch__label">{label}</span> : null}
      {description ? <span className="al-switch__desc">{description}</span> : null}
    </label>
  );
}
