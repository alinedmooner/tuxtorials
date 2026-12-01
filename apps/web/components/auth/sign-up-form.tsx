'use client';
/**
 * Sign-up form (name, email and password).
 *
 * @packageDocumentation
 */
import { Button, Input } from '@tuxtorials/ui';
import { useActionState } from 'react';

import { signUpErrorMessage, type AuthError } from '@/lib/auth/messages';

/** Minimum password length, mirrored from the server configuration. */
const MIN_PASSWORD_LENGTH = 10;

/** Creates an account; resolves with an error when it fails. */
export type SignUpFn = (input: {
  name: string;
  email: string;
  password: string;
}) => Promise<{ error?: AuthError | null }>;

/** Props of {@link SignUpForm}. */
export interface SignUpFormProps {
  /** Performs the sign-up. */
  signUp: SignUpFn;
  /** Called after the account is created (the user is signed in). */
  onSuccess: () => void;
}

/** Form state. */
interface State {
  /** Error about the whole form. */
  formError: string | null;
  /** Error about the password field. */
  passwordError: string | null;
}

/**
 * Account creation.
 *
 * @param props - See {@link SignUpFormProps}.
 * @returns The form.
 */
export function SignUpForm({ signUp, onSuccess }: SignUpFormProps) {
  const [state, action, pending] = useActionState(
    async (_previous: State, data: FormData): Promise<State> => {
      const input = {
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        password: String(data.get('password') ?? ''),
      };
      if (input.password.length < MIN_PASSWORD_LENGTH) {
        return {
          formError: null,
          passwordError: `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
        };
      }
      const { error } = await signUp(input);
      if (error) return { formError: signUpErrorMessage(error), passwordError: null };
      onSuccess();
      return { formError: null, passwordError: null };
    },
    { formError: null, passwordError: null },
  );

  return (
    <form action={action} className="al-stack" noValidate>
      <Input label="Nombre" name="name" autoComplete="name" required />
      <Input label="Correo" name="email" type="email" autoComplete="email" required />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        helper={`Al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
        error={state.passwordError}
      />
      {state.formError ? (
        <p role="alert" className="al-field__help al-field__help--error">
          {state.formError}
        </p>
      ) : null}
      <Button type="submit" loading={pending} fullWidth>
        Crear cuenta
      </Button>
    </form>
  );
}
