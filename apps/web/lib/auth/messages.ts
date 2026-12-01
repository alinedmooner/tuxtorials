/**
 * Spanish wording of authentication errors. Messages never reveal whether
 * an email exists on sign-in.
 *
 * @packageDocumentation
 */

/** An error as returned by the auth client. */
export interface AuthError {
  /** HTTP status. */
  status?: number | undefined;
  /** Better Auth error code. */
  code?: string | undefined;
}

/**
 * Explains a sign-in error.
 *
 * @param error - Error from the auth client.
 * @returns One sentence.
 */
export function signInErrorMessage(error: AuthError): string {
  if (error.status === 429) return 'Demasiados intentos. Espera un minuto.';
  if (error.status === 401 || error.status === 400) return 'Correo o contraseña incorrectos.';
  if (error.code === 'BANNED_USER') return 'Esta cuenta está suspendida.';
  return 'No se pudo entrar. Inténtalo de nuevo.';
}

/**
 * Explains a sign-up error.
 *
 * @param error - Error from the auth client.
 * @returns One sentence.
 */
export function signUpErrorMessage(error: AuthError): string {
  if (
    error.code === 'USER_ALREADY_EXISTS' ||
    error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
  ) {
    return 'Ya hay una cuenta con ese correo.';
  }
  if (error.code === 'PASSWORD_TOO_SHORT') return 'Usa al menos 10 caracteres.';
  if (error.code === 'INVALID_EMAIL') return 'Ese correo no parece válido.';
  if (error.status === 429) return 'Demasiados intentos. Espera un minuto.';
  return 'No se pudo crear la cuenta. Inténtalo de nuevo.';
}
