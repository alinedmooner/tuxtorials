/**
 * Specification of the sign-in form.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SignInForm, type SignInFn } from './sign-in-form';

describe('SignInForm', () => {
  it('signs in with email and password and reports success', async () => {
    const signIn = vi.fn<SignInFn>(async () => ({}));
    const onSuccess = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<SignInForm signIn={signIn} onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('Correo'), 'ada@tux.test');
    await user.type(screen.getByLabelText('Contraseña'), 'una-clave-larga');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(signIn).toHaveBeenCalledWith('ada@tux.test', 'una-clave-larga');
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('explains wrong credentials without saying which one failed', async () => {
    const signIn = vi.fn<SignInFn>(async () => ({ error: { status: 401 } }));
    const user = userEvent.setup();
    render(<SignInForm signIn={signIn} onSuccess={() => {}} />);

    await user.type(screen.getByLabelText('Correo'), 'ada@tux.test');
    await user.type(screen.getByLabelText('Contraseña'), 'mala-clave-larga');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');
  });

  it('asks to wait after too many attempts', async () => {
    const user = userEvent.setup();
    render(<SignInForm signIn={async () => ({ error: { status: 429 } })} onSuccess={() => {}} />);

    await user.type(screen.getByLabelText('Correo'), 'ada@tux.test');
    await user.type(screen.getByLabelText('Contraseña'), 'una-clave-larga');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demasiados intentos. Espera un minuto.',
    );
  });
});
