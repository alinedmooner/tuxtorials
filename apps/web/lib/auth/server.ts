/**
 * Server-side auth for the web app: the Better Auth instance and the
 * session helpers of the Data Access Layer.
 *
 * @packageDocumentation
 */
import 'server-only';

import { createAuth, type Auth, type Session } from '@tuxtorials/auth';
import { env } from '@tuxtorials/env';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { getDatabase } from '@/lib/db';
import { services } from '@/lib/services';
import { welcomeEmail } from '@tuxtorials/email';
import { publicEnv } from '@tuxtorials/env/public';

/** Lazily created auth server. */
let instance: Auth | undefined;

/**
 * Returns the auth server, creating it on first use.
 *
 * @returns The auth server.
 */
export function getAuth(): Auth {
  instance ??= createAuth({
    db: getDatabase().db,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    github: env.githubOAuth,
    onUserCreated: async (user) => {
      const { email, analytics } = services();
      await email.send({
        to: user.email,
        ...welcomeEmail({ name: user.name, appUrl: publicEnv.NEXT_PUBLIC_APP_URL }),
      });
      await analytics.track({ name: 'user.signed_up', distinctId: user.id });
    },
  });
  return instance;
}

/**
 * Reads the session of the current request (memoised per request).
 *
 * @returns The session, or `null` for anonymous visitors.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  return getAuth().api.getSession({ headers: await headers() });
});

/**
 * Returns the session or sends the visitor to sign in.
 *
 * @param next - Path to return to after signing in.
 * @returns The session.
 */
export async function requireSession(next: string): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(`/entrar?siguiente=${encodeURIComponent(next)}`);
  return session;
}
