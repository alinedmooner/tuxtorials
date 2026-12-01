/**
 * Select: the native `<select>`, styled. Keeps native keyboard and mobile
 * behaviour.
 *
 * @packageDocumentation
 */
import { useId, type ReactNode, type SelectHTMLAttributes } from 'react';

import { cx } from '../lib/cx.ts';
import { FieldHelp, FieldLabel } from './Field.tsx';
import { Icon } from './Icon.tsx';

/** An option of {@link Select}. */
export interface SelectOption {
  /** Submitted value. */
  value: string;
  /** Visible text. */
  label: string;
  /** Makes the option unselectable. */
  disabled?: boolean;
}

/** Props of {@link Select}. */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Visible label. */
  label?: ReactNode;
  /** Marks the field as optional. */
  optional?: boolean;
  /** Text shown next to the label of optional fields. */
  optionalText?: string;
  /** Neutral helper under the field. */
  helper?: ReactNode;
  /** Error message; sets `aria-invalid`. */
  error?: ReactNode;
  /** Height scale. */
  size?: 'sm' | 'md' | 'lg';
  /** Options in display order. */
  options: SelectOption[];
  /** Disabled first option shown until the user picks one (uncontrolled only). */
  placeholder?: string;
}

/**
 * Labelled native select.
 *
 * @param props - See {@link SelectProps}.
 * @returns The field with its label and help line.
 */
export function Select({
  label,
  optional = false,
  optionalText = 'Opcional',
  helper,
  error,
  size = 'md',
  options,
  placeholder,
  disabled = false,
  id,
  className,
  style,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-help`;
  const uncontrolledPlaceholder =
    rest.value === undefined && rest.defaultValue === undefined && placeholder
      ? { defaultValue: '' }
      : {};

  return (
    <div className={cx('al-field', className)} style={style}>
      {label ? (
        <FieldLabel htmlFor={fieldId} optionalText={optional ? optionalText : undefined}>
          {label}
        </FieldLabel>
      ) : null}
      <div
        className={cx(
          'al-control',
          'al-control--select',
          size !== 'md' && `al-control--${size}`,
          Boolean(error) && 'al-control--error',
          disabled && 'al-control--disabled',
        )}
      >
        <select
          id={fieldId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helper ? helpId : undefined}
          {...uncontrolledPlaceholder}
          {...rest}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size={16} className="al-control__chevron" />
      </div>
      <FieldHelp id={helpId} helper={helper} error={error} />
    </div>
  );
}
