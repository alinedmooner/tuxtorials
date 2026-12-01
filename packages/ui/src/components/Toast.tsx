'use client';
/**
 * Toast: inverse-surface notification, and the region that stacks them.
 * Toasts are presentational; the caller owns the list.
 *
 * @packageDocumentation
 */
import { useEffect, type HTMLAttributes, type ReactNode } from 'react';

import { cx } from '../lib/cx.ts';
import { Icon, type IconName } from './Icon.tsx';

/** Tone of a toast. */
export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';

/** Default icon of each tone. */
const TONE_ICONS: Record<ToastTone, IconName | null> = {
  neutral: null,
  success: 'circle-check',
  warning: 'triangle-alert',
  danger: 'circle-alert',
};

/** Inline action of a toast. */
export interface ToastAction {
  /** Button text. */
  label: string;
  /** Click handler. */
  onClick: () => void;
}

/** Props of {@link Toast}. */
export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** First line. */
  title?: ReactNode;
  /** Second line. */
  description?: ReactNode;
  /** Tone; picks the icon. */
  tone?: ToastTone;
  /** Overrides the tone icon; `null` removes it. */
  icon?: IconName | null;
  /** Optional inline action. */
  action?: ToastAction;
  /** Shows the dismiss button and enables auto-dismiss. */
  onDismiss?: () => void;
  /** Milliseconds before auto-dismiss; 0 disables it. */
  duration?: number;
  /** Accessible name of the dismiss button. */
  dismissLabel?: string;
}

/**
 * Notification.
 *
 * @param props - See {@link ToastProps}.
 * @returns A `role="status"` element.
 */
export function Toast({
  title,
  description,
  tone = 'neutral',
  icon,
  action,
  onDismiss,
  duration = 5000,
  dismissLabel = 'Descartar',
  className,
  ...rest
}: ToastProps) {
  useEffect(() => {
    if (!onDismiss || !duration) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [onDismiss, duration]);

  const name = icon === undefined ? TONE_ICONS[tone] : icon;
  return (
    <div
      className={cx('al-toast', `al-toast--${tone}`, !name && 'al-toast--no-icon', className)}
      role="status"
      {...rest}
    >
      {name ? (
        <span className="al-toast__icon">
          <Icon name={name} size={18} />
        </span>
      ) : null}
      <div className="al-toast__text">
        {title ? <div className="al-toast__title">{title}</div> : null}
        {description ? <div className="al-toast__desc">{description}</div> : null}
      </div>
      <div className="al-toast__actions">
        {action ? (
          <button type="button" className="al-toast__action" onClick={action.onClick}>
            {action.label}
          </button>
        ) : null}
        {onDismiss ? (
          <button
            type="button"
            className="al-toast__close"
            aria-label={dismissLabel}
            onClick={onDismiss}
          >
            <Icon name="x" size={16} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Props of {@link ToastRegion}. */
export interface ToastRegionProps {
  /** Screen corner. */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top' | 'bottom';
  /** Toasts. */
  children?: ReactNode;
  /** Extra class names. */
  className?: string;
}

/**
 * Fixed, polite live region that stacks toasts.
 *
 * @param props - See {@link ToastRegionProps}.
 * @returns The region element.
 */
export function ToastRegion({ position = 'bottom-right', children, className }: ToastRegionProps) {
  return (
    <div
      className={cx('al-toast-region', `al-toast-region--${position}`, className)}
      aria-live="polite"
    >
      {children}
    </div>
  );
}
