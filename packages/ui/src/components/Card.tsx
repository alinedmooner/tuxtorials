/**
 * Card: hairline surface. Compose it with `eyebrow`, `title`, `description`
 * and `meta`, or pass children. `href` or `onClick` makes the whole card
 * interactive (its border turns ink on hover).
 *
 * @packageDocumentation
 */
import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon } from './Icon.tsx';

/** Props of {@link Card}. */
export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** Element to render; defaults to `a`, `button` or `div` depending on the handlers. */
  as?: ElementType;
  /** Inner padding scale. */
  padding?: 'sm' | 'md' | 'lg';
  /** Forces the interactive hover treatment. */
  interactive?: boolean;
  /** Removes the padding (media cards). */
  flush?: boolean;
  /** Turns the card into a link. */
  href?: string;
  /** Turns the card into a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Media slot above the body. */
  media?: ReactNode;
  /** Mono eyebrow line, e.g. `Python · Básico`. */
  eyebrow?: ReactNode;
  /** Card title. */
  title?: ReactNode;
  /** One or two sentences. */
  description?: ReactNode;
  /** Metadata line at the bottom of the body. */
  meta?: ReactNode;
  /** Footer slot below the body. */
  footer?: ReactNode;
  /** Shows the brand arrow in the head. */
  arrow?: boolean;
}

/**
 * Hairline card.
 *
 * @param props - See {@link CardProps}.
 * @returns The card element.
 */
export function Card({
  as,
  padding = 'md',
  interactive = false,
  flush = false,
  href,
  onClick,
  media,
  eyebrow,
  title,
  description,
  meta,
  footer,
  arrow = false,
  children,
  className,
  ...rest
}: CardProps) {
  const Tag: ElementType = as ?? (href ? 'a' : onClick ? 'button' : 'div');
  const isInteractive = interactive || Boolean(href) || Boolean(onClick);
  const hasBody = Boolean(eyebrow || title || description || meta || children);

  return (
    <Tag
      className={cx(
        'al-card',
        isInteractive && 'al-card--interactive',
        padding !== 'md' && `al-card--pad-${padding}`,
        flush && 'al-card--flush',
        className,
      )}
      href={href}
      onClick={onClick}
      type={Tag === 'button' ? 'button' : undefined}
      {...rest}
    >
      {media ? <div className="al-card__media">{media}</div> : null}
      {hasBody ? (
        <div className="al-card__body">
          {eyebrow || arrow ? (
            <div className="al-card__head">
              {eyebrow ? <span className="al-card__eyebrow">{eyebrow}</span> : <span />}
              {arrow ? <Icon name="arrow-up-right" size={18} className="al-card__arrow" /> : null}
            </div>
          ) : null}
          {title ? <div className="al-card__title">{title}</div> : null}
          {description ? <div className="al-card__desc">{description}</div> : null}
          {children}
          {meta ? <div className="al-card__meta">{meta}</div> : null}
        </div>
      ) : null}
      {footer ? <div className="al-card__footer">{footer}</div> : null}
    </Tag>
  );
}
