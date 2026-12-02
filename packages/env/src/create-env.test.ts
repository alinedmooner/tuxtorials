/**
 * Specification of the environment factory.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { createAppEnv } from './create-env.ts';

/** A complete and valid set of variables used as the baseline for each case. */
const valid = {
  DATABASE_URL: 'postgres://tux:tux@localhost:5432/tuxtorials',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
};

describe('createAppEnv', () => {
  it('parses valid variables and applies defaults', () => {
    const env = createAppEnv(valid);

    expect(env.DATABASE_URL).toBe(valid.DATABASE_URL);
    expect(env.NODE_ENV).toBe('development');
    expect(env.BETTER_AUTH_URL).toBe('http://localhost:3000');
    expect(env.NEXT_PUBLIC_APP_URL).toBe('http://localhost:3000');
    expect(env.SANDBOX_ENABLED).toBe(false);
  });

  it('throws when a required variable is missing', () => {
    expect(() => createAppEnv({ BETTER_AUTH_SECRET: valid.BETTER_AUTH_SECRET })).toThrow(
      /DATABASE_URL/,
    );
  });

  it('rejects an auth secret shorter than 32 characters', () => {
    expect(() => createAppEnv({ ...valid, BETTER_AUTH_SECRET: 'short' })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });

  it('treats empty strings as undefined so defaults apply', () => {
    const env = createAppEnv({ ...valid, BETTER_AUTH_URL: '' });

    expect(env.BETTER_AUTH_URL).toBe('http://localhost:3000');
  });

  it('parses boolean flags from strings', () => {
    expect(createAppEnv({ ...valid, SANDBOX_ENABLED: 'true' }).SANDBOX_ENABLED).toBe(true);
    expect(createAppEnv({ ...valid, SANDBOX_ENABLED: '0' }).SANDBOX_ENABLED).toBe(false);
  });

  it('enables GitHub OAuth only when both credentials are present', () => {
    expect(createAppEnv(valid).githubOAuth).toBeNull();
    expect(
      createAppEnv({ ...valid, GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret' })
        .githubOAuth,
    ).toEqual({ clientId: 'id', clientSecret: 'secret' });
  });

  it('throws when only one GitHub credential is set', () => {
    expect(() => createAppEnv({ ...valid, GITHUB_CLIENT_ID: 'id' })).toThrow(
      /GITHUB_CLIENT_SECRET/,
    );
  });

  it('leaves email and analytics optional, with sensible defaults', () => {
    const env = createAppEnv(valid);

    expect(env.RESEND_API_KEY).toBeUndefined();
    expect(env.EMAIL_FROM).toBe('tuxtorials <hola@tuxtorials.dev>');
    expect(env.POSTHOG_KEY).toBeUndefined();
    expect(env.POSTHOG_HOST).toBe('https://eu.i.posthog.com');
  });

  it('skips validation when asked to, for tooling that runs without secrets', () => {
    expect(() => createAppEnv({}, { skipValidation: true })).not.toThrow();
  });
});
