/**
 * Specification of the Dialog component.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Dialog } from './Dialog.tsx';

/**
 * Harness with an opener button, to check focus return.
 *
 * @returns The opener and the dialog.
 */
function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reiniciar ejercicio"
        description="Perderás tus cambios."
        footer={<button type="button">Reiniciar</button>}
      >
        <input aria-label="Motivo" />
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('renders nothing while closed', () => {
    render(<Dialog open={false} onClose={() => {}} title="X" />);

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('is a labelled and described modal', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    const dialog = screen.getByRole('dialog', { name: 'Reiniciar ejercicio' });

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Perderás tus cambios.');
  });

  it('moves focus inside, traps Tab and returns focus on Escape', async () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Abrir' });
    await userEvent.click(opener);

    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Cerrar' })).toHaveFocus());
    await userEvent.tab();
    expect(screen.getByLabelText('Motivo')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Reiniciar' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Cerrar' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Reiniciar' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('closes on overlay click unless disabled', async () => {
    const onClose = vi.fn<() => void>();
    const { rerender } = render(<Dialog open onClose={onClose} title="X" />);

    await userEvent.click(document.querySelector('.al-dialog__overlay')!);
    expect(onClose).toHaveBeenCalledOnce();

    rerender(<Dialog open onClose={onClose} title="X" closeOnOverlay={false} />);
    await userEvent.click(document.querySelector('.al-dialog__overlay')!);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
