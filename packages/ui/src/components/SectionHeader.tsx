/**
 * SectionHeader: the hairline + mono index + title device that opens every
 * section. Children render under the description (lists, grids).
 *
 * @packageDocumentation
 */
import type { HTMLAttributes, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';

/** Props of {@link SectionHeader}. */
export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Mono index, e.g. `01`. */
  index?: string;
  /** Mono label next to the index. */
  label?: string;
  /** Section heading. */
  title?: ReactNode;
  /** Heading level; sections under a page `h1` use 2. */
  headingLevel?: 2 | 3 | 4;
  /** Supporting sentence under the heading. */
  description?: ReactNode;
  /** Action aligned to the right (a link or button). */
  action?: ReactNode;
  /** Size scale. */
  size?: 'sm' | 'md' | 'lg';
  /** Uses a hairline instead of the strong rule. */
  hairline?: boolean;
}

/**
 * Opens a section with the system's structural signature.
 *
 * @param props - See {@link SectionHeaderProps}.
 * @returns A `<section>`.
 */
export function SectionHeader({
  index,
  label,
  title,
  headingLevel = 2,
  description,
  action,
  size = 'md',
  hairline = false,
  children,
  className,
  ...rest
}: SectionHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section
      className={cx(
        'al-section',
        size !== 'md' && `al-section--${size}`,
        hairline && 'al-section--hairline',
        className,
      )}
      {...rest}
    >
      {index || label ? (
        <div className="al-section__index">
          {index ? <b>{index}</b> : null}
          {label ? <span className="al-section__label">{label}</span> : null}
        </div>
      ) : null}
      <div className="al-section__main">
        {title ? <Heading className="al-section__title">{title}</Heading> : null}
        {description ? <p className="al-section__desc">{description}</p> : null}
        {children}
      </div>
      {action ? <div className="al-section__action">{action}</div> : null}
    </section>
  );
}
