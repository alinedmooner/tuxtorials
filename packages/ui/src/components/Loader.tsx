/**
 * Loader: the only loading indicator of the system. It is the mark itself,
 * its three dots lighting in sequence from bottom-left to top-right.
 *
 * @packageDocumentation
 */
import type { SVGAttributes } from 'react';

import { cx } from '../lib/cx';

/** Animation delay of each dot, following the mark's diagonal. */
const DOTS = [
  { cx: 1, cy: 3, delay: '0s' },
  { cx: 2, cy: 2, delay: '.15s' },
  { cx: 3, cy: 1, delay: '.3s' },
] as const;

/** Props of {@link Loader}. */
export interface LoaderProps extends SVGAttributes<SVGSVGElement> {
  /** Size in px of the 4×4 frame. */
  size?: number;
  /** Accessible status text. */
  label?: string;
}

/**
 * Animated mark announcing a pending state.
 *
 * @param props - See {@link LoaderProps}.
 * @returns An SVG with `role="status"`.
 */
export function Loader({ size = 16, label = 'Cargando', className, ...rest }: LoaderProps) {
  return (
    <svg
      className={cx('al-loader', className)}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the loader is inline SVG inside buttons and text; <output> cannot hold SVG geometry.
      role="status"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 4 4"
      {...rest}
    >
      {DOTS.map((dot) => (
        <circle
          key={dot.delay}
          className="al-loader__dot"
          cx={dot.cx}
          cy={dot.cy}
          r=".5"
          fill="currentColor"
          style={{ animationDelay: dot.delay }}
        />
      ))}
    </svg>
  );
}
