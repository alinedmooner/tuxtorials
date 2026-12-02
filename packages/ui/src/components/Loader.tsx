/**
 * Loader: the only loading indicator. A terminal prompt (`>_`) whose cursor
 * blinks: the same chevron as the mark's beak, so loading states carry the
 * brand.
 *
 * @packageDocumentation
 */
import type { SVGAttributes } from 'react';

import { cx } from '../lib/cx.ts';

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
      role="status"
      aria-label={label}
      width={size}
      height={size}
      viewBox="0 0 4 4"
      {...rest}
    >
      <path
        className="al-loader__prompt"
        d="M0.7 1.1 1.6 2 0.7 2.9"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.42}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        className="al-loader__cursor"
        x="2"
        y="2.55"
        width="1.4"
        height="0.42"
        rx="0.21"
        fill="currentColor"
      />
    </svg>
  );
}
