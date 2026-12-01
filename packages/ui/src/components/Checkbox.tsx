'use client';
/**
 * Checkbox with label and optional description. Supports `indeterminate`.
 *
 * @packageDocumentation
 */
import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon } from './Icon.tsx';

/** Props of {@link Checkbox}. */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Visible label. */
  label?: ReactNode;
  /** Secondary line under the label. */
  description?: ReactNode;
  /** Mixed state (e.g. "select all" with some selected). */
  indeterminate?: boolean;
}

/**
 * Labelled checkbox.
 *
 * @param props - See {@link CheckboxProps}.
 * @returns A `<label>` wrapping the native input.
 */
export function Checkbox({
  label,
  description,
  indeterminate = false,
  disabled = false,
  className,
  style,
  ...rest
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={cx('al-check', disabled && 'al-check--disabled', className)} style={style}>
      <input ref={ref} type="checkbox" disabled={disabled} {...rest} />
      <span className="al-check__box" aria-hidden="true">
        <Icon name={indeterminate ? 'minus' : 'check'} size={12} strokeWidth={2.5} />
      </span>
      {label ? <span className="al-check__label">{label}</span> : null}
      {description ? <span className="al-check__desc">{description}</span> : null}
    </label>
  );
}
