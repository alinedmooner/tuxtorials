/**
 * Specification of the sign-up form.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SignUpForm, type SignUpFn } from './sign-up-form';

/**
 * Fills the form.
 *
 * @param user - user-event instance.
 * @param password - Password to type.
 */
async function fill(user: ReturnType<typeof userEvent.setup>, password: string) {
  await user.type(screen.getByLabelText('Nombre'), 'Ada');
  await user.type(screen.getByLabelText('Correo'), 'ada@tux.test');
  await user.type(screen.getByLabelText('Contraseña'), password);
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('SignUpForm', () => {
  it('creates the account', async () => {
    const signUp = vi.fn<SignUpFn>(async () => ({}));
    const onSuccess = vi.fn<() => void>();
    const user = userEvent.setup();
    render(<SignUpForm signUp={signUp} onSuccess={onSuccess} />);

    await fill(user, 'una-clave-larga');

    expect(signUp).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@tux.test',
      password: 'una-clave-larga',
    });
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('checks the password length before sending', async () => {
    const signUp = vi.fn<SignUpFn>(async () => ({}));
    const user = userEvent.setup();
    render(<SignUpForm signUp={signUp} onSuccess={() => {}} />);

    await fill(user, 'corta');

    expect(signUp).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'Usa al menos 10 caracteres.',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('aria-invalid', 'true');
  });

  it('says when the email is already registered', async () => {
    const user = userEvent.setup();
    render(
      <SignUpForm
        signUp={async () => ({ error: { status: 422, code: 'USER_ALREADY_EXISTS' } })}
        onSuccess={() => {}}
      />,
    );

    await fill(user, 'una-clave-larga');

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya hay una cuenta con ese correo.');
  });
});
