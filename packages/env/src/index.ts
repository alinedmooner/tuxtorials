/**
 * The application's validated environment, built once from `process.env`.
 *
 * Set `SKIP_ENV_VALIDATION=1` only for tooling that runs without secrets.
 *
 * @packageDocumentation
 */
import { createAppEnv } from './create-env.ts';

export type { AppEnv, GitHubOAuthCredentials } from './create-env.ts';

/** Validated environment variables. Import this instead of using `process.env`. */
export const env = createAppEnv(process.env, {
  skipValidation: Boolean(process.env['SKIP_ENV_VALIDATION']),
});
