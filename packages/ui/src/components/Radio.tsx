/**
 * Radio: a single option. Group radios by giving them the same `name`.
 *
 * @packageDocumentation
 */
import type { InputHTMLAttributes, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';

/** Props of {@link Radio}. */
export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Visible label. */
  label?: ReactNode;
  /** Secondary line under the label. */
  description?: ReactNode;
}

/**
 * Labelled radio option.
 *
 * @param props - See {@link RadioProps}.
 * @returns A `<label>` wrapping the native input.
 */
export function Radio({
  label,
  description,
  disabled = false,
  className,
  style,
  ...rest
}: RadioProps) {
  return (
    <label
      className={cx('al-check', 'al-check--radio', disabled && 'al-check--disabled', className)}
      style={style}
    >
      <input type="radio" disabled={disabled} {...rest} />
      <span className="al-check__box" aria-hidden="true">
        <span className="al-check__dot" />
      </span>
      {label ? <span className="al-check__label">{label}</span> : null}
      {description ? <span className="al-check__desc">{description}</span> : null}
    </label>
  );
}
