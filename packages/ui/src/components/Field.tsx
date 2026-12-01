/**
 * Shared pieces of the form fields (label and help line), used by
 * {@link Input} and {@link Select}.
 *
 * @packageDocumentation
 */
import type { ReactNode } from 'react';

/** Props of {@link FieldLabel}. */
interface FieldLabelProps {
  /** Id of the control the label names. */
  htmlFor: string;
  /** Visible label text. */
  children: ReactNode;
  /** Text shown for optional fields; omitted when the field is required. */
  optionalText?: string | undefined;
}

/**
 * Visible label of a field. Required is the default and is not starred;
 * optional fields say so.
 *
 * @param props - See {@link FieldLabelProps}.
 * @returns A `<label>`.
 */
export function FieldLabel({ htmlFor, children, optionalText }: FieldLabelProps) {
  return (
    <label className="al-field__label" htmlFor={htmlFor}>
      {children}
      {optionalText ? <small>{optionalText}</small> : null}
    </label>
  );
}

/** Props of {@link FieldHelp}. */
interface FieldHelpProps {
  /** Id referenced by the control's `aria-describedby`. */
  id: string;
  /** Neutral helper text. */
  helper?: ReactNode;
  /** Error message; replaces the helper and is announced. */
  error?: ReactNode;
}

/**
 * Helper or error line under a field.
 *
 * @param props - See {@link FieldHelpProps}.
 * @returns The help line, or `null` when there is nothing to say.
 */
export function FieldHelp({ id, helper, error }: FieldHelpProps) {
  if (error) {
    return (
      <div id={id} className="al-field__help al-field__help--error" role="alert">
        {error}
      </div>
    );
  }
  return helper ? (
    <div id={id} className="al-field__help">
      {helper}
    </div>
  ) : null;
}
