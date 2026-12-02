/**
 * Factory for the application's typed environment.
 *
 * Every environment variable used anywhere in the monorepo is declared and
 * validated here. Code must read configuration through the object returned by
 * {@link createAppEnv} (exported as `env` from the package root) and never
 * touch `process.env` directly.
 *
 * @packageDocumentation
 */
import { createEnv } from '@t3-oss/env-core';
import * as z from 'zod';

/**
 * Boolean flag parsed from an environment string.
 * `"true"` and `"1"` are true; anything else (or absence) is false.
 */
const flag = z
  .enum(['true', 'false', '1', '0'])
  .optional()
  .transform((value) => value === 'true' || value === '1');

/** Server-only variables. Never exposed to the browser bundle. */
const server = {
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  BETTER_AUTH_URL: z.url().default('http://localhost:3000'),
  GITHUB_CLIENT_ID: z.string().min(1).optional(),
  GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
  SANDBOX_ENABLED: flag,
  /** Resend API key; without it emails are logged to the console. */
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).default('tuxtorials <hola@tuxtorials.dev>'),
  /** PostHog project key; without it analytics are off. */
  POSTHOG_KEY: z.string().min(1).optional(),
  POSTHOG_HOST: z.url().default('https://eu.i.posthog.com'),
};

/** Variables safe to ship to the browser. They must start with `NEXT_PUBLIC_`. */
const client = {
  NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),
};

/** Raw key/value source, usually `process.env`. */
export type RuntimeEnv = Record<string, string | undefined>;

/** Options for {@link createAppEnv}. */
export interface CreateAppEnvOptions {
  /**
   * Skip validation entirely. Only for tooling that runs without secrets
   * (linters, static analysis). Values are then returned unchecked.
   */
  skipValidation?: boolean;
}

/** GitHub OAuth credentials, present only when both halves are configured. */
export interface GitHubOAuthCredentials {
  /** OAuth app client id. */
  clientId: string;
  /** OAuth app client secret. */
  clientSecret: string;
}

/**
 * Builds the validated, typed environment from a raw source.
 *
 * @param runtimeEnv - Raw variables, e.g. `process.env`.
 * @param options - See {@link CreateAppEnvOptions}.
 * @returns The parsed variables plus derived settings such as `githubOAuth`.
 * @throws Error when a variable is missing or invalid, naming the variable.
 *
 * @example
 * ```ts
 * const env = createAppEnv(process.env);
 * env.DATABASE_URL; // string, validated as a URL
 * ```
 */
export function createAppEnv(runtimeEnv: RuntimeEnv, options: CreateAppEnvOptions = {}) {
  const parsed = createEnv({
    server,
    client,
    clientPrefix: 'NEXT_PUBLIC_',
    runtimeEnv,
    emptyStringAsUndefined: true,
    skipValidation: options.skipValidation ?? false,
    isServer: true,
    onValidationError: (issues) => {
      const details = issues
        .map((issue) => `${issue.path?.map(String).join('.') ?? '?'}: ${issue.message}`)
        .join('; ');
      throw new Error(`Invalid environment variables · ${details}`);
    },
  });

  return { ...parsed, githubOAuth: resolveGitHubOAuth(parsed, options) };
}

/**
 * Derives the GitHub OAuth credentials, enforcing that both or neither are set.
 *
 * @param parsed - Parsed variables.
 * @param options - Factory options; validation is skipped when requested.
 * @returns The credentials, or `null` when GitHub sign-in is disabled.
 * @throws Error when only one of the two variables is set.
 */
function resolveGitHubOAuth(
  parsed: { GITHUB_CLIENT_ID?: string | undefined; GITHUB_CLIENT_SECRET?: string | undefined },
  options: CreateAppEnvOptions,
): GitHubOAuthCredentials | null {
  const { GITHUB_CLIENT_ID: clientId, GITHUB_CLIENT_SECRET: clientSecret } = parsed;
  if (clientId && clientSecret) return { clientId, clientSecret };
  if ((clientId || clientSecret) && !options.skipValidation) {
    const missing = clientId ? 'GITHUB_CLIENT_SECRET' : 'GITHUB_CLIENT_ID';
    throw new Error(
      `Invalid environment variables · ${missing} is required when the other GitHub credential is set`,
    );
  }
  return null;
}

/** The typed environment object produced by {@link createAppEnv}. */
export type AppEnv = ReturnType<typeof createAppEnv>;
