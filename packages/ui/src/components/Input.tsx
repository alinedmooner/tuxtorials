/**
 * Input: text field with label, helper and inline error. Set `multiline` for
 * a textarea. Helper and error are linked with `aria-describedby`.
 *
 * @packageDocumentation
 */
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

import { cx } from '../lib/cx.ts';
import { FieldHelp, FieldLabel } from './Field.tsx';
import { Icon, type IconName } from './Icon.tsx';

/** Props shared by the single-line and multiline renderings. */
interface InputOwnProps {
  /** Visible label. */
  label?: ReactNode;
  /** Marks the field as optional. */
  optional?: boolean;
  /** Text shown next to the label of optional fields. */
  optionalText?: string;
  /** Neutral helper under the field. */
  helper?: ReactNode;
  /** Error message; sets `aria-invalid` and replaces the helper. */
  error?: ReactNode;
  /** Height scale. */
  size?: 'sm' | 'md' | 'lg';
  /** Leading affix: an icon name or a node. */
  prefix?: IconName | ReactNode;
  /** Trailing affix: an icon name or a node. */
  suffix?: IconName | ReactNode;
  /** Renders a `<textarea>`. */
  multiline?: boolean;
  /** Rows of the textarea. */
  rows?: number;
}

/** Props of {@link Input}. */
export type InputProps = InputOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof InputOwnProps> &
  Pick<TextareaHTMLAttributes<HTMLTextAreaElement>, 'cols' | 'wrap'>;

/**
 * Renders an affix slot.
 *
 * @param affix - Icon name or node.
 * @returns The affix wrapper, or `null`.
 */
function renderAffix(affix: IconName | ReactNode) {
  if (affix === undefined || affix === null) return null;
  return (
    <span className="al-control__affix">
      {typeof affix === 'string' ? <Icon name={affix as IconName} size={16} /> : affix}
    </span>
  );
}

/**
 * Labelled text field.
 *
 * @param props - See {@link InputProps}.
 * @returns The field with its label and help line.
 */
export function Input({
  label,
  optional = false,
  optionalText = 'Opcional',
  helper,
  error,
  size = 'md',
  prefix,
  suffix,
  multiline = false,
  rows = 3,
  disabled = false,
  id,
  className,
  style,
  ...rest
}: InputProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helpId = `${fieldId}-help`;
  const describedBy = error || helper ? helpId : undefined;
  const shared = {
    id: fieldId,
    disabled,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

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
          size !== 'md' && `al-control--${size}`,
          Boolean(error) && 'al-control--error',
          disabled && 'al-control--disabled',
          multiline && 'al-control--multiline',
        )}
      >
        {renderAffix(prefix)}
        {multiline ? (
          <textarea
            rows={rows}
            {...shared}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input {...shared} {...rest} />
        )}
        {renderAffix(suffix)}
      </div>
      <FieldHelp id={helpId} helper={helper} error={error} />
    </div>
  );
}
