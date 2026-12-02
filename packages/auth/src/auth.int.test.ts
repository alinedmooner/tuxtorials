/**
 * Integration tests of the Better Auth configuration against Postgres.
 *
 * @packageDocumentation
 */
import { createDatabase } from '@tuxtorials/db';
import { sql } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, inject, it } from 'vitest';

import { createAuth } from './auth.ts';

const database = createDatabase(inject('databaseUrl'));
const auth = createAuth({
  db: database.db,
  secret: 'x'.repeat(32),
  baseURL: 'http://localhost:3000',
  github: null,
});

/**
 * Registers a user and returns the session cookie headers.
 *
 * @param email - Email.
 * @returns Request headers carrying the session cookie.
 */
async function signUp(email: string): Promise<Headers> {
  const response = await auth.api.signUpEmail({
    body: { email, password: 'una-clave-larga', name: 'Ada' },
    asResponse: true,
  });
  expect(response.ok).toBe(true);
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');
  return new Headers({ cookie });
}

describe('createAuth', () => {
  beforeEach(async () => {
    await database.db.execute(sql`TRUNCATE "user", session, account, verification CASCADE`);
  });
  afterAll(async () => {
    await database.close();
  });

  it('signs up with email and password and opens a session as a student', async () => {
    const headers = await signUp('ada@tux.test');
    const session = await auth.api.getSession({ headers });

    expect(session?.user).toMatchObject({ email: 'ada@tux.test', role: 'student', locale: 'es' });
  });

  it('rejects short passwords', async () => {
    await expect(
      auth.api.signUpEmail({ body: { email: 'b@tux.test', password: 'corta', name: 'B' } }),
    ).rejects.toThrow(/password too short/i);
  });

  it('signs in with the right password only', async () => {
    await signUp('grace@tux.test');

    await expect(
      auth.api.signInEmail({ body: { email: 'grace@tux.test', password: 'una-clave-larga' } }),
    ).resolves.toMatchObject({ user: { email: 'grace@tux.test' } });
    await expect(
      auth.api.signInEmail({ body: { email: 'grace@tux.test', password: 'mala-clave-1' } }),
    ).rejects.toThrow(/invalid email or password/i);
  });

  it('lets an admin change roles and refuses it to students', async () => {
    const adminHeaders = await signUp('admin@tux.test');
    await database.db.execute(sql`UPDATE "user" SET role = 'admin' WHERE email = 'admin@tux.test'`);
    const studentHeaders = await signUp('alumno@tux.test');
    const student = await auth.api.getSession({ headers: studentHeaders });

    await expect(
      auth.api.setRole({
        headers: studentHeaders,
        body: { userId: student?.user.id ?? '', role: 'admin' },
      }),
    ).rejects.toThrow(/not allowed/i);
    await auth.api.setRole({
      headers: adminHeaders,
      body: { userId: student?.user.id ?? '', role: 'instructor' },
    });

    const updated = await auth.api.getSession({
      headers: studentHeaders,
      query: { disableCookieCache: true },
    });
    expect(updated?.user.role).toBe('instructor');
  });

  it('calls the user-created hook once per new account', async () => {
    const created: string[] = [];
    const hooked = createAuth({
      db: database.db,
      secret: 'x'.repeat(32),
      baseURL: 'http://localhost:3000',
      github: null,
      onUserCreated: async (user) => {
        created.push(user.email);
      },
    });
    await hooked.api.signUpEmail({
      body: { email: 'nuevo@tux.test', password: 'una-clave-larga', name: 'N' },
    });

    expect(created).toEqual(['nuevo@tux.test']);
  });

  it('offers GitHub only when it is configured', () => {
    const withGithub = createAuth({
      db: database.db,
      secret: 'x'.repeat(32),
      baseURL: 'http://localhost:3000',
      github: { clientId: 'id', clientSecret: 'secret' },
    });

    expect(Object.keys(auth.options.socialProviders ?? {})).toEqual([]);
    expect(Object.keys(withGithub.options.socialProviders ?? {})).toEqual(['github']);
  });
});
