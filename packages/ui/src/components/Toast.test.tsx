/**
 * Specification of the Toast and ToastRegion components.
 *
 * @packageDocumentation
 */
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toast, ToastRegion } from './Toast.tsx';

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the tone icon, title and description as a status', () => {
    const { container } = render(
      <Toast tone="success" title="Lección completada." description="Sigue así." />,
    );

    expect(screen.getByRole('status')).toHaveClass('al-toast', 'al-toast--success');
    expect(container.querySelector('[data-icon="circle-check"]')).toBeInTheDocument();
    expect(screen.getByText('Lección completada.')).toHaveClass('al-toast__title');
  });

  it('runs its action and can be dismissed', async () => {
    const onClick = vi.fn<() => void>();
    const onDismiss = vi.fn<() => void>();
    render(
      <Toast
        title="Guardado."
        action={{ label: 'Deshacer', onClick }}
        onDismiss={onDismiss}
        duration={0}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('auto-dismisses after its duration', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn<() => void>();
    render(<Toast title="Hecho." onDismiss={onDismiss} duration={1000} />);

    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe('ToastRegion', () => {
  it('is a polite live region at the chosen corner', () => {
    const { container } = render(<ToastRegion position="top-right" />);

    expect(container.firstChild).toHaveAttribute('aria-live', 'polite');
    expect(container.firstChild).toHaveClass('al-toast-region--top-right');
  });
});
