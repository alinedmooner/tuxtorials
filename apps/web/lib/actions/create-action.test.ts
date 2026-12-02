/**
 * Specification of the Server Action builder.
 *
 * @packageDocumentation
 */
import { describe, expect, it, vi } from 'vitest';
import * as z from 'zod';

import { createActionFactory } from './create-action';

/** A signed-in student. */
const student = { user: { id: 'u1', role: 'student', banned: false } };

describe('createAction', () => {
  it('validates the input before anything else', async () => {
    const handler = vi.fn<() => Promise<string>>(async () => 'ok');
    const createAction = createActionFactory({ getSession: async () => student });
    const action = createAction({ input: z.object({ key: z.string().min(1) }), handler });

    expect(await action({ key: '' })).toEqual({
      ok: false,
      error: { code: 'invalid-input', message: 'Los datos enviados no son válidos.' },
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('requires a session', async () => {
    const createAction = createActionFactory({ getSession: async () => null });
    const action = createAction({ input: z.object({}), handler: async () => 'ok' });

    expect(await action({})).toEqual({
      ok: false,
      error: { code: 'unauthenticated', message: 'Inicia sesión para continuar.' },
    });
  });

  it('enforces roles', async () => {
    const createAction = createActionFactory({ getSession: async () => student });
    const action = createAction({
      input: z.object({}),
      roles: ['admin'],
      handler: async () => 'ok',
    });

    expect(await action({})).toEqual({
      ok: false,
      error: { code: 'forbidden', message: 'No tienes permiso para hacer esto.' },
    });
  });

  it('refuses banned users', async () => {
    const createAction = createActionFactory({
      getSession: async () => ({ user: { ...student.user, banned: true } }),
    });
    const action = createAction({ input: z.object({}), handler: async () => 'ok' });

    expect((await action({})).ok).toBe(false);
  });

  it('passes the parsed input and the user to the handler', async () => {
    const createAction = createActionFactory({ getSession: async () => student });
    const action = createAction({
      input: z.object({ key: z.string().trim() }),
      handler: async ({ input, user }) => `${user.id}:${input.key}`,
    });

    expect(await action({ key: ' go/f ' })).toEqual({ ok: true, data: 'u1:go/f' });
  });

  it('turns unexpected failures into a generic error', async () => {
    const createAction = createActionFactory({ getSession: async () => student });
    const action = createAction({
      input: z.object({}),
      handler: async () => {
        throw new Error('db down');
      },
    });

    expect(await action({})).toEqual({
      ok: false,
      error: { code: 'internal', message: 'Algo salió mal. Inténtalo de nuevo.' },
    });
  });
});
