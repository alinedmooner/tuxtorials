'use client';
/**
 * Sign-in form (email and password).
 *
 * @packageDocumentation
 */
import { Button, Input } from '@tuxtorials/ui';
import { useActionState } from 'react';

import { signInErrorMessage, type AuthError } from '@/lib/auth/messages';

/** Signs in; resolves with an error when it fails. */
export type SignInFn = (email: string, password: string) => Promise<{ error?: AuthError | null }>;

/** Props of {@link SignInForm}. */
export interface SignInFormProps {
  /** Performs the sign-in. */
  signIn: SignInFn;
  /** Called after a successful sign-in. */
  onSuccess: () => void;
}

/**
 * Email and password sign-in.
 *
 * @param props - See {@link SignInFormProps}.
 * @returns The form.
 */
export function SignInForm({ signIn, onSuccess }: SignInFormProps) {
  const [message, action, pending] = useActionState(
    async (_previous: string | null, data: FormData) => {
      const { error } = await signIn(
        String(data.get('email') ?? ''),
        String(data.get('password') ?? ''),
      );
      if (error) return signInErrorMessage(error);
      onSuccess();
      return null;
    },
    null,
  );

  return (
    <form action={action} className="al-stack">
      <Input label="Correo" name="email" type="email" autoComplete="email" required />
      <Input
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {message ? (
        <p role="alert" className="al-field__help al-field__help--error">
          {message}
        </p>
      ) : null}
      <Button type="submit" loading={pending} fullWidth>
        Entrar
      </Button>
    </form>
  );
}
