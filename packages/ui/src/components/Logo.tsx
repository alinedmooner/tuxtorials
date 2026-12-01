/**
 * Brand components: the mark (three dots on a 45° diagonal) and the
 * tuxtorials lockup (mark + live wordmark).
 *
 * @packageDocumentation
 */
import type { CSSProperties, HTMLAttributes, SVGAttributes } from 'react';

import { cx } from '../lib/cx.ts';

/** Props of {@link LogoMark}. */
export interface LogoMarkProps extends SVGAttributes<SVGSVGElement> {
  /** Size in px of the frame (or of the dots when `frame` is false). */
  size?: number;
  /** Keep the half-dot clear space around the mark (4×4 frame). */
  frame?: boolean;
  /** Fill colour; follows the text colour by default. */
  color?: string;
}

/**
 * The mark: three equal dots, each centre one diameter from the next.
 * Inline SVG, so it is exact at any size. Decorative by default.
 *
 * @param props - See {@link LogoMarkProps}.
 * @returns The mark as an SVG.
 */
export function LogoMark({
  size = 32,
  frame = true,
  color = 'currentColor',
  className,
  ...rest
}: LogoMarkProps) {
  const offset = frame ? 1 : 0.5;
  return (
    <svg
      className={cx('al-logo__mark', className)}
      width={size}
      height={size}
      viewBox={frame ? '0 0 4 4' : '0 0 3 3'}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <circle cx={offset} cy={offset + 2} r=".5" fill={color} />
      <circle cx={offset + 1} cy={offset + 1} r=".5" fill={color} />
      <circle cx={offset + 2} cy={offset} r=".5" fill={color} />
    </svg>
  );
}

/** Props of {@link Logo}. */
export interface LogoProps extends HTMLAttributes<HTMLElement> {
  /** Lockup, mark only or wordmark only. */
  variant?: 'lockup' | 'mark' | 'wordmark';
  /** Frame size of the mark in px; the wordmark scales from it. */
  size?: number;
  /** Force the ink for a ground (`light` or `dark`); follows the theme by default. */
  on?: 'auto' | 'light' | 'dark';
  /** Makes the logo a link (usually to the home page). */
  href?: string;
  /** Small trailing label, e.g. an environment name. */
  small?: string;
  /** Overrides the derived wordmark size in px. */
  fontSize?: number;
}

/**
 * The tuxtorials lockup. The wordmark is live type at the proportions of the
 * brand sheet: 0.73× the frame, separated by 0.31× the frame.
 *
 * @param props - See {@link LogoProps}.
 * @returns A `<span>`, or an `<a>` when `href` is set.
 */
export function Logo({
  variant = 'lockup',
  size = 32,
  on = 'auto',
  href,
  small,
  fontSize,
  className,
  style,
  ...rest
}: LogoProps) {
  const showMark = variant !== 'wordmark';
  const showWord = variant !== 'mark';
  const wordSize = fontSize ?? (showMark ? Math.round(size * 0.73) : 16);
  const gap = showMark && showWord ? Math.round(size * 0.31) : 0;
  const props = {
    className: cx('al-logo', on !== 'auto' && `al-logo--on-${on}`, className),
    'aria-label': 'tuxtorials',
    style: { '--logo-fs': `${wordSize}px`, '--logo-gap': `${gap}px`, ...style } as CSSProperties,
    ...rest,
  };
  const content = (
    <>
      {showMark ? <LogoMark size={size} /> : null}
      {showWord ? (
        <span className="al-logo__word">
          <b>tux</b>torials
        </span>
      ) : null}
      {small ? <span className="al-logo__small">{small}</span> : null}
    </>
  );

  return href ? (
    <a href={href} {...props}>
      {content}
    </a>
  ) : (
    <span {...props}>{content}</span>
  );
}
