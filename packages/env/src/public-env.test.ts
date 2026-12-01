/**
 * Specification of the public (browser-safe) environment.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { createPublicEnv } from './public-env.ts';

describe('createPublicEnv', () => {
  it('defaults the app URL for local development', () => {
    expect(createPublicEnv({}).NEXT_PUBLIC_APP_URL).toBe('http://localhost:3000');
  });

  it('validates and normalises the app URL without a trailing slash', () => {
    expect(
      createPublicEnv({ NEXT_PUBLIC_APP_URL: 'https://tuxtorials.dev/' }).NEXT_PUBLIC_APP_URL,
    ).toBe('https://tuxtorials.dev');
    expect(() => createPublicEnv({ NEXT_PUBLIC_APP_URL: 'no-url' })).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it('does not require server secrets', () => {
    expect(() => createPublicEnv({ NEXT_PUBLIC_APP_URL: 'https://a.dev' })).not.toThrow();
  });
});
