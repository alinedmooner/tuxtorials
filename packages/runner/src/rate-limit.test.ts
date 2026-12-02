/**
 * Specification of the rate limiter and its runner decorator.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { MemoryRateLimiter, withRateLimit } from './rate-limit.ts';
import { fakeRunner } from './testing.ts';

describe('MemoryRateLimiter', () => {
  it('allows a number of hits per window and key', async () => {
    let now = 0;
    const limiter = new MemoryRateLimiter({ limit: 2, windowMs: 1000, now: () => now });

    expect((await limiter.consume('a')).allowed).toBe(true);
    expect((await limiter.consume('a')).allowed).toBe(true);
    expect(await limiter.consume('a')).toEqual({ allowed: false, retryAfterMs: 1000 });
    expect((await limiter.consume('b')).allowed).toBe(true);

    now = 1000;
    expect((await limiter.consume('a')).allowed).toBe(true);
  });
});

describe('withRateLimit', () => {
  it('rejects runs over the limit without reaching the runner', async () => {
    const inner = fakeRunner('sandbox-go');
    const runner = withRateLimit(
      inner,
      new MemoryRateLimiter({ limit: 1, windowMs: 60_000, now: () => 0 }),
      'user-1',
    );
    const request = { files: [{ name: 'main.go', content: '' }] };

    expect((await runner.execute(request)).ok).toBe(true);
    expect(await runner.execute(request)).toEqual({
      ok: false,
      error: { kind: 'rate-limited', retryAfterMs: 60_000 },
    });
    expect(inner.calls).toHaveLength(1);
  });
});
