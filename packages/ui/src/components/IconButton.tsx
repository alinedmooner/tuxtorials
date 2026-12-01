/**
 * IconButton: square, icon-only button. `label` is required and becomes the
 * accessible name and the native tooltip.
 *
 * @packageDocumentation
 */
import type { ButtonHTMLAttributes } from 'react';

import { cx } from '../lib/cx.ts';
import type { ButtonSize, ButtonVariant } from './Button.tsx';
import { Icon, type IconName } from './Icon.tsx';
import { Loader } from './Loader.tsx';

/** Props of {@link IconButton}. */
export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Icon from the registry. */
  icon: IconName;
  /** Accessible name; also shown as the native tooltip. */
  label: string;
  /** Visual weight; ghost by default. */
  variant?: ButtonVariant;
  /** Size scale. */
  size?: ButtonSize;
  /** Replaces the icon with the loader and disables the button. */
  loading?: boolean;
  /** Renders a link instead of a button. */
  href?: string;
}

/** Icon pixel size for each button size. */
const ICON_SIZE: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 20 };

/**
 * Icon-only action.
 *
 * @param props - See {@link IconButtonProps}.
 * @returns A `<button>`, or an `<a>` when `href` is set.
 */
export function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  loading = false,
  href,
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  const classes = cx(
    'al-btn',
    'al-btn--icon',
    `al-btn--${variant}`,
    size !== 'md' && `al-btn--${size}`,
    className,
  );
  const content = loading ? (
    <Loader size={ICON_SIZE[size]} />
  ) : (
    <Icon name={icon} size={ICON_SIZE[size]} />
  );

  if (href && !disabled) {
    return (
      <a className={classes} href={href} aria-label={label} title={label}>
        {content}
      </a>
    );
  }
  return (
    <button
      className={classes}
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      {...rest}
    >
      {content}
    </button>
  );
}
