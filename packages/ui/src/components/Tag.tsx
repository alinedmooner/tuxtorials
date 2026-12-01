/**
 * Tag: pill for filters, keywords and tokens. Clickable when `onClick` is set
 * (a toggle button), removable when `onRemove` is set.
 *
 * @packageDocumentation
 */
import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon, type IconName } from './Icon.tsx';

/** Props of {@link Tag}. */
export interface TagProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Label; long labels truncate with an ellipsis. */
  children: ReactNode;
  /** Optional leading icon. */
  icon?: IconName;
  /** Pressed state when the tag is a toggle. */
  selected?: boolean;
  /** Size scale. */
  size?: 'sm' | 'md';
  /** Makes the tag a toggle button. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Adds a 24px remove target. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name prefix of the remove button. */
  removeLabel?: string;
}

/**
 * Filter or keyword pill.
 *
 * @param props - See {@link TagProps}.
 * @returns A `<span>`, or a `<button aria-pressed>` when clickable.
 */
export function Tag({
  children,
  icon,
  selected = false,
  size = 'md',
  onClick,
  onRemove,
  removeLabel = 'Quitar',
  className,
  ...rest
}: TagProps) {
  const classes = cx(
    'al-tag',
    size === 'sm' && 'al-tag--sm',
    onClick && 'al-tag--clickable',
    selected && 'al-tag--selected',
    onRemove && 'al-tag--removable',
    className,
  );
  const content = (
    <>
      {icon ? <Icon name={icon} size={size === 'sm' ? 12 : 14} /> : null}
      <span className="al-tag__label">{children}</span>
    </>
  );
  const remove = onRemove ? (
    <button
      type="button"
      className="al-tag__remove"
      aria-label={typeof children === 'string' ? `${removeLabel} ${children}` : removeLabel}
      onClick={(event) => {
        event.stopPropagation();
        onRemove(event);
      }}
    >
      <Icon name="x" size={12} strokeWidth={2} />
    </button>
  ) : null;

  if (onClick) {
    // A removable toggle cannot nest buttons, so the toggle and the remove
    // target sit side by side inside the pill.
    return onRemove ? (
      <span className={classes} {...rest}>
        <button type="button" className="al-tag__toggle" aria-pressed={selected} onClick={onClick}>
          {content}
        </button>
        {remove}
      </span>
    ) : (
      <button type="button" className={classes} aria-pressed={selected} onClick={onClick} {...rest}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes} {...rest}>
      {content}
      {remove}
    </span>
  );
}
