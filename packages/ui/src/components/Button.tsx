/**
 * Button: the primary action component. Renders an `<a>` when `href` is set.
 *
 * @packageDocumentation
 */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon, type IconName } from './Icon.tsx';
import { Loader } from './Loader.tsx';

/** Visual weight of a button. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
/** Height scale shared by buttons. */
export type ButtonSize = 'sm' | 'md' | 'lg';

/** Props shared by the button and link renderings. */
interface ButtonOwnProps {
  /** Visual weight. */
  variant?: ButtonVariant;
  /** Height scale. */
  size?: ButtonSize;
  /** Optional icon from the registry. */
  icon?: IconName;
  /** Side of the label the icon sits on. */
  iconPosition?: 'left' | 'right';
  /** Shows the loader, disables the button and sets `aria-busy`. */
  loading?: boolean;
  /** Stretches to the container width. */
  fullWidth?: boolean;
  /** Label. */
  children?: ReactNode;
}

/** Props of {@link Button}: button attributes, or anchor attributes when `href` is set. */
export type ButtonProps = ButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps> &
  Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'>;

/**
 * Action button following the design system's variants and sizes.
 *
 * @param props - See {@link ButtonProps}.
 * @returns A `<button>`, or an `<a>` when `href` is set and the button is enabled.
 *
 * @example
 * ```tsx
 * <Button icon="arrow-right" iconPosition="right">Siguiente lección</Button>
 * ```
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  href,
  target,
  rel,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = cx(
    'al-btn',
    `al-btn--${variant}`,
    size !== 'md' && `al-btn--${size}`,
    fullWidth && 'al-btn--full',
    loading && 'al-btn--loading',
    className,
  );
  const iconSize = size === 'lg' ? 18 : 16;
  const lead = loading ? (
    <Loader size={16} />
  ) : icon && iconPosition === 'left' ? (
    <Icon name={icon} size={iconSize} className="al-icon--lead" />
  ) : null;
  const trail =
    !loading && icon && iconPosition === 'right' ? (
      <Icon name={icon} size={iconSize} className="al-icon--trail" />
    ) : null;
  const content = (
    <>
      {lead}
      <span className="al-btn__label">{children}</span>
      {trail}
    </>
  );

  if (href && !disabled) {
    return (
      <a className={classes} href={href} target={target} rel={rel} aria-busy={loading || undefined}>
        {content}
      </a>
    );
  }
  return (
    <button
      className={classes}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}
