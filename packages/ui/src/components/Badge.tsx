/**
 * Badge: small status label. Meaning never relies on colour alone; the text
 * carries it.
 *
 * @packageDocumentation
 */
import type { HTMLAttributes } from 'react';

import { cx } from '../lib/cx.ts';

/** Hue of a badge. */
export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'inverse';

/** Props of {@link Badge}. */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Hue. */
  tone?: BadgeTone;
  /** Fill style. */
  variant?: 'soft' | 'solid' | 'outline';
  /** Size scale. */
  size?: 'sm' | 'md';
  /** Adds a status dot. */
  dot?: boolean;
  /** Pulses the dot (stops under reduced motion). */
  live?: boolean;
  /** Sets the label in the mono face. */
  mono?: boolean;
}

/**
 * Status label.
 *
 * @param props - See {@link BadgeProps}.
 * @returns A `<span>`.
 */
export function Badge({
  tone = 'neutral',
  variant = 'soft',
  size = 'md',
  dot = false,
  live = false,
  mono = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cx(
        'al-badge',
        `al-badge--${tone}`,
        `al-badge--${variant}`,
        size === 'sm' && 'al-badge--sm',
        mono && 'al-badge--mono',
        live && 'al-badge--live',
        className,
      )}
      {...rest}
    >
      {dot || live ? <span className="al-badge__dot" aria-hidden="true" /> : null}
      <span className="al-badge__label">{children}</span>
    </span>
  );
}
