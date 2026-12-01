'use client';
/**
 * Tooltip: hover/focus label for icon-only controls. It describes its single
 * child element (`aria-describedby`) and can be dismissed with Escape
 * (WCAG 1.4.13).
 *
 * @packageDocumentation
 */
import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

import { cx } from '../lib/cx.ts';

/** Props of {@link Tooltip}. */
export interface TooltipProps {
  /** Tooltip text. */
  content: ReactNode;
  /** Optional keyboard shortcut rendered as `<kbd>`. */
  shortcut?: string;
  /** Side of the trigger. */
  placement?: 'top' | 'bottom' | 'left' | 'right';
  /** Milliseconds before showing. */
  delay?: number;
  /** The trigger: a single focusable element. */
  children: ReactElement<HTMLAttributes<HTMLElement>>;
  /** Extra class names for the wrapper. */
  className?: string;
}

/**
 * Tooltip around a trigger element.
 *
 * @param props - See {@link TooltipProps}.
 * @returns The wrapper with the trigger and the tooltip.
 */
export function Tooltip({
  content,
  shortcut,
  placement = 'top',
  delay = 300,
  children,
  className,
}: TooltipProps) {
  // `armed` follows the pointer/focus; `elapsed` turns true once the delay
  // has passed while armed. The tooltip is open only when both hold.
  const [armed, setArmed] = useState(false);
  const [elapsed, setElapsed] = useState(false);
  const id = useId();
  const open = armed && elapsed;

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setElapsed(true), delay);
    return () => clearTimeout(timer);
  }, [armed, delay]);

  /** Starts the delay before showing. */
  const show = () => setArmed(true);
  /** Hides the tooltip immediately and resets the delay. */
  const hide = () => {
    setArmed(false);
    setElapsed(false);
  };

  const own = children.props;

  return (
    <span className={cx('al-tooltip-wrap', className)}>
      {cloneElement(children, {
        'aria-describedby': id,
        onMouseEnter: (event) => {
          own.onMouseEnter?.(event);
          show();
        },
        onMouseLeave: (event) => {
          own.onMouseLeave?.(event);
          hide();
        },
        onFocus: (event) => {
          own.onFocus?.(event);
          show();
        },
        onBlur: (event) => {
          own.onBlur?.(event);
          hide();
        },
        onKeyDown: (event) => {
          own.onKeyDown?.(event);
          if (event.key === 'Escape') hide();
        },
      })}
      <span
        id={id}
        role="tooltip"
        className={cx('al-tooltip', `al-tooltip--${placement}`, open && 'al-tooltip--open')}
      >
        {content}
        {shortcut ? <kbd>{shortcut}</kbd> : null}
      </span>
    </span>
  );
}
