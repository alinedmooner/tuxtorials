/**
 * Public API of the auth package (server side).
 *
 * @packageDocumentation
 */
export { ac, roles, statement } from './access.ts';
export {
  createAuth,
  MIN_PASSWORD_LENGTH,
  type Auth,
  type AuthOptions,
  type Session,
} from './auth.ts';
export * from './policies.ts';

// Re-exported so the app does not depend on better-auth directly.
export { toNextJsHandler } from 'better-auth/next-js';
