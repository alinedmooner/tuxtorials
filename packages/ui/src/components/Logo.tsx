/**
 * Brand components: the tuxtorials mark (a penguin with a prompt for a
 * beak) and the lockup (mark + live wordmark). tuxtorials uses the Alined
 * Labs design system but has its own mark.
 *
 * @packageDocumentation
 */
import type { CSSProperties, HTMLAttributes, SVGAttributes } from 'react';

import { cx } from '../lib/cx.ts';

/** Body of the mark: the penguin with its belly and eye cut out (even-odd). */
export const MARK_BODY_PATH =
  'M1.75 0.5a1.25 1.6 0 1 0 0.0001 0Z M1.95 1.6a0.75 0.9 0 1 0 0.0001 0Z M2.2 1.08a0.17 0.17 0 1 0 0.0001 0Z';
/** Beak of the mark: a prompt chevron, the terminal's `>`. */
export const MARK_PROMPT_PATH = 'M3.12 1.12 3.56 1.45 3.12 1.78';

/** Props of {@link LogoMark}. */
export interface LogoMarkProps extends SVGAttributes<SVGSVGElement> {
  /** Size in px of the 4×4 frame. */
  size?: number;
  /** Fill colour; follows the text colour by default. */
  color?: string;
}

/**
 * The tuxtorials mark: an abstract penguin (tux) whose beak is a prompt
 * chevron. It reads as "a learner at the terminal". Flat, monochrome and
 * drawn in `currentColor`, so it follows the theme; exact at 16px.
 *
 * @param props - See {@link LogoMarkProps}.
 * @returns The mark as an SVG.
 */
export function LogoMark({ size = 32, color = 'currentColor', className, ...rest }: LogoMarkProps) {
  return (
    <svg
      className={cx('al-logo__mark', className)}
      width={size}
      height={size}
      viewBox="0 0 4 4"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path data-part="body" d={MARK_BODY_PATH} fill={color} fillRule="evenodd" />
      <path
        data-part="prompt"
        d={MARK_PROMPT_PATH}
        fill="none"
        stroke={color}
        strokeWidth={0.24}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
