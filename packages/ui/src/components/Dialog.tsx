'use client';
/**
 * Dialog: modal in a portal. Traps Tab inside, closes on Escape and (by
 * default) on overlay click, and returns focus to the element that opened it.
 *
 * @packageDocumentation
 */
import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { cx } from '../lib/cx.ts';
import { IconButton } from './IconButton.tsx';

/** Elements that can receive keyboard focus. */
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Props of {@link Dialog}. */
export interface DialogProps {
  /** Whether the dialog is shown. */
  open: boolean;
  /** Called on Escape, overlay click or the close button. */
  onClose: () => void;
  /** Title; becomes the accessible name. */
  title?: ReactNode;
  /** Description; becomes the accessible description. */
  description?: ReactNode;
  /** Width scale. */
  size?: 'sm' | 'md' | 'lg';
  /** Close when the overlay is clicked. */
  closeOnOverlay?: boolean;
  /** Show the close button in the head. */
  showClose?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Actions row. */
  footer?: ReactNode;
  /** Body. */
  children?: ReactNode;
  /** Extra class names for the panel. */
  className?: string;
}

/**
 * Returns the focusable elements of a container that are not hidden or inert.
 *
 * @param container - Element to search.
 * @returns Focusable elements in document order.
 */
function focusableIn(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => !element.closest('[hidden],[inert]'),
  );
}

/**
 * Modal dialog.
 *
 * @param props - See {@link DialogProps}.
 * @returns The portal with the overlay and the panel, or `null` when closed.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  closeOnOverlay = true,
  showClose = true,
  closeLabel = 'Cerrar',
  footer,
  children,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-desc`;
  const requestClose = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;

    /**
     * Closes on Escape and keeps Tab inside the panel.
     *
     * @param event - Document keydown event.
     */
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose();
        return;
      }
      if (event.key !== 'Tab' || !ref.current) return;
      const elements = focusableIn(ref.current);
      const first = elements[0];
      const last = elements.at(-1);
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === ref.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => {
      const panel = ref.current;
      if (panel) (focusableIn(panel)[0] ?? panel).focus();
    }, 0);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      clearTimeout(timer);
      opener?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="al-dialog__overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (closeOnOverlay && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={cx('al-dialog', size !== 'md' && `al-dialog--${size}`, className)}
      >
        {title || showClose ? (
          <div className="al-dialog__head">
            <div>
              {title ? (
                <div className="al-dialog__title" id={titleId}>
                  {title}
                </div>
              ) : null}
              {description ? (
                <div className="al-dialog__desc" id={descriptionId}>
                  {description}
                </div>
              ) : null}
            </div>
            {showClose ? (
              <IconButton icon="x" label={closeLabel} variant="ghost" size="sm" onClick={onClose} />
            ) : null}
          </div>
        ) : null}
        <div className="al-dialog__body">{children}</div>
        {footer ? <div className="al-dialog__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
