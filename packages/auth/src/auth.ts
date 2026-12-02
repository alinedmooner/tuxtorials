/**
 * Better Auth configuration (Factory). The app builds one instance with its
 * environment; tests build their own against a disposable database.
 *
 * @packageDocumentation
 */
import { schema, type Db } from '@tuxtorials/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins/admin';

import { ac, roles } from './access.ts';

/** Inputs of {@link createAuth}. */
export interface AuthOptions {
  /** Database. */
  db: Db;
  /** Secret used to sign cookies and tokens (32+ characters). */
  secret: string;
  /** Public origin of the app. */
  baseURL: string;
  /** GitHub OAuth credentials, or `null` to disable GitHub sign-in. */
  github: { clientId: string; clientSecret: string } | null;
  /** Called after an account is created (welcome email, analytics). */
  onUserCreated?: (user: { id: string; email: string; name: string }) => Promise<void>;
}

/** Minimum password length (NIST SP 800-63B recommends 8 or more). */
export const MIN_PASSWORD_LENGTH = 10;

/**
 * Creates the Better Auth instance.
 *
 * @param options - See {@link AuthOptions}.
 * @returns The auth server (API, handler and options).
 */
export function createAuth({ db, secret, baseURL, github, onUserCreated }: AuthOptions) {
  return betterAuth({
    appName: 'tuxtorials',
    secret,
    baseURL,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: 128,
    },
    socialProviders: github
      ? { github: { clientId: github.clientId, clientSecret: github.clientSecret } }
      : {},
    user: {
      additionalFields: {
        locale: { type: 'string', required: false, defaultValue: 'es', input: true },
      },
    },
    session: {
      // Cache the session in a signed cookie for a few minutes to avoid a
      // database read on every request.
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    rateLimit: { enabled: true, window: 60, max: 100 },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await onUserCreated?.({ id: user.id, email: user.email, name: user.name });
          },
        },
      },
    },
    plugins: [
      admin({ ac, roles, defaultRole: 'student', adminRoles: ['admin'] }),
      // Must stay last: it forwards Set-Cookie from server actions to Next.
      nextCookies(),
    ],
  });
}

/** The auth server type. */
export type Auth = ReturnType<typeof createAuth>;

/** A session as returned by `auth.api.getSession`. */
export type Session = NonNullable<Awaited<ReturnType<Auth['api']['getSession']>>>;
