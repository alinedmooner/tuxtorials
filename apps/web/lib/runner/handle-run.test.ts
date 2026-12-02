/**
 * Specification of the execution endpoint handler.
 *
 * @packageDocumentation
 */
import { ok } from '@tuxtorials/result';
import { MemoryRateLimiter, RunnerRegistry } from '@tuxtorials/runner';
import { fakeRunner } from '@tuxtorials/runner/testing';
import { describe, expect, it } from 'vitest';

import { handleRun } from './handle-run';

/**
 * Builds a POST request.
 *
 * @param body - JSON body.
 * @returns The request.
 */
const post = (body: unknown) =>
  new Request('http://localhost/api/run', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'content-type': 'application/json' },
  });

/** A valid body. */
const body = {
  runtime: 'sandbox-go',
  files: [{ name: 'main.go', content: 'package main' }],
  stdin: '',
};

/**
 * Dependencies with a signed-in learner and a Go runner.
 *
 * @param overrides - Replaced dependencies.
 * @returns The dependencies.
 */
function deps(overrides: Partial<Parameters<typeof handleRun>[1]> = {}) {
  return {
    getSession: async () => ({ user: { id: 'u1', role: 'student', banned: false } }),
    registry: new RunnerRegistry().register(
      fakeRunner('sandbox-go', () =>
        ok({ stdout: 'hola\n', stderr: '', exitCode: 0, durationMs: 5 }),
      ),
    ),
    limiter: new MemoryRateLimiter({ limit: 5, windowMs: 60_000 }),
    ...overrides,
  };
}

describe('handleRun', () => {
  it('runs the program for a signed-in learner', async () => {
    const response = await handleRun(post(body), deps());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      value: { stdout: 'hola\n', stderr: '', exitCode: 0, durationMs: 5 },
    });
  });

  it('requires a session', async () => {
    expect((await handleRun(post(body), deps({ getSession: async () => null }))).status).toBe(401);
  });

  it('rejects malformed bodies and oversized code', async () => {
    expect((await handleRun(post({ runtime: 'cobol' }), deps())).status).toBe(400);
    const huge = { ...body, files: [{ name: 'main.go', content: 'x'.repeat(200_001) }] };
    expect((await handleRun(post(huge), deps())).status).toBe(400);
  });

  it('answers 503 for runtimes without a server runner', async () => {
    expect((await handleRun(post({ ...body, runtime: 'sandbox-rust' }), deps())).status).toBe(503);
  });

  it('answers 429 with Retry-After when the learner exceeds the budget', async () => {
    const limited = deps({
      limiter: new MemoryRateLimiter({ limit: 1, windowMs: 30_000, now: () => 0 }),
    });
    await handleRun(post(body), limited);
    const response = await handleRun(post(body), limited);

    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('30');
  });
});
