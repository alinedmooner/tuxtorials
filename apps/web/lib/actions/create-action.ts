/**
 * Server Action builder (Command pattern). Every mutation goes through the
 * same pipeline: validate the input with Zod → require a session → check the
 * role → run the handler → return a serialisable result. Handlers never see
 * unvalidated input or anonymous users, and unexpected errors never leak
 * details to the browser.
 *
 * @packageDocumentation
 */
import { hasRole, isActive } from '@tuxtorials/auth/policies';
import type * as z from 'zod';

/** The session fields actions need. */
export interface ActionSession {
  /** The signed-in user. */
  user: { id: string; role?: string | null | undefined; banned?: boolean | null | undefined };
}

/** Error codes of an action. */
export type ActionErrorCode =
  | 'invalid-input'
  | 'unauthenticated'
  | 'forbidden'
  | 'rate-limited'
  | 'internal';

/** Result of an action, safe to send to the browser. */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ActionErrorCode; message: string } };

/** Spanish message of each error code. */
const MESSAGES: Record<ActionErrorCode, string> = {
  'invalid-input': 'Los datos enviados no son válidos.',
  unauthenticated: 'Inicia sesión para continuar.',
  forbidden: 'No tienes permiso para hacer esto.',
  'rate-limited': 'Has hecho demasiadas peticiones. Espera un momento.',
  internal: 'Algo salió mal. Inténtalo de nuevo.',
};

/**
 * Builds a failed result.
 *
 * @param code - Error code.
 * @returns The result.
 */
export function failure(code: ActionErrorCode): {
  ok: false;
  error: { code: ActionErrorCode; message: string };
} {
  return { ok: false, error: { code, message: MESSAGES[code] } };
}

/** Definition of an action. */
export interface ActionDefinition<Schema extends z.ZodType, T> {
  /** Input schema. */
  input: Schema;
  /** Roles allowed to run the action; any signed-in user when omitted. */
  roles?: readonly string[];
  /** The command itself. */
  handler: (context: { input: z.output<Schema>; user: ActionSession['user'] }) => Promise<T>;
}

/** Dependencies of the factory, injected for tests. */
export interface ActionDependencies {
  /** Reads the session of the current request. */
  getSession: () => Promise<ActionSession | null>;
  /** Reports unexpected errors. */
  onError?: (error: unknown) => void;
}

/**
 * Creates a `createAction` bound to its dependencies.
 *
 * @param dependencies - Session reader and error reporter.
 * @returns The `createAction` function.
 */
export function createActionFactory({
  getSession,
  onError = (error) => console.error(error),
}: ActionDependencies) {
  return function createAction<Schema extends z.ZodType, T>(
    definition: ActionDefinition<Schema, T>,
  ) {
    return async (raw: z.input<Schema>): Promise<ActionResult<T>> => {
      const parsed = definition.input.safeParse(raw);
      if (!parsed.success) return failure('invalid-input');

      const session = await getSession();
      if (!session) return failure('unauthenticated');
      if (!isActive(session.user)) return failure('forbidden');
      if (definition.roles && !hasRole(session.user, definition.roles)) return failure('forbidden');

      try {
        return {
          ok: true,
          data: await definition.handler({ input: parsed.data, user: session.user }),
        };
      } catch (error) {
        onError(error);
        return failure('internal');
      }
    };
  };
}
