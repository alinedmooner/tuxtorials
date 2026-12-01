'use client';
/**
 * Sign-in and sign-up forms bound to the auth client, with the redirect to
 * the page the visitor came from (`?siguiente=`, same-origin paths only).
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import type { Route } from 'next';
import { useRouter, useSearchParams } from 'next/navigation';

import { SignInForm } from './sign-in-form';
import { SignUpForm } from './sign-up-form';

/**
 * Resolves where to go after authenticating. Only same-site absolute paths
 * are accepted, so the parameter cannot be used as an open redirect.
 *
 * @param value - The `siguiente` parameter.
 * @returns A safe path.
 */
export function safeNextPath(value: string | null): Route {
  return (value && value.startsWith('/') && !value.startsWith('//') ? value : '/panel') as Route;
}

/**
 * Sign-in bound to Better Auth.
 *
 * @returns The form.
 */
export function ConnectedSignIn() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get('siguiente'));
  return (
    <SignInForm
      signIn={(email, password) => authClient.signIn.email({ email, password })}
      onSuccess={() => {
        router.push(next);
        router.refresh();
      }}
    />
  );
}

/**
 * Sign-up bound to Better Auth.
 *
 * @returns The form.
 */
export function ConnectedSignUp() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get('siguiente'));
  return (
    <SignUpForm
      signUp={(input) => authClient.signUp.email(input)}
      onSuccess={() => {
        router.push(next);
        router.refresh();
      }}
    />
  );
}

/**
 * GitHub sign-in button.
 *
 * @returns A button that starts the OAuth flow.
 */
export function GitHubSignIn() {
  const next = safeNextPath(useSearchParams().get('siguiente'));
  return (
    <button
      type="button"
      className="al-btn al-btn--secondary al-btn--full"
      onClick={() => authClient.signIn.social({ provider: 'github', callbackURL: next })}
    >
      <span className="al-btn__label">Entrar con GitHub</span>
    </button>
  );
}
