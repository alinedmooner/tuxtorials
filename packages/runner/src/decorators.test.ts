/**
 * Specification of the runner decorators.
 *
 * @packageDocumentation
 */
import { err, ok } from '@tuxtorials/result';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MemoryCache, withCache, withTimeout } from './decorators.ts';
import { fakeRunner } from './testing.ts';

/** A request reused by the cases. */
const request = { files: [{ name: 'main.py', content: 'print(1)' }] };

describe('withTimeout', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('passes results through when the runner is fast enough', async () => {
    const runner = withTimeout(fakeRunner('pyodide'), 1000);

    expect((await runner.execute(request)).ok).toBe(true);
    expect(runner.runtime).toBe('pyodide');
  });

  it('turns a slow run into a timeout error and asks the runner to stop', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const slow = fakeRunner('pyodide', (req) => {
      if (req.signal) signals.push(req.signal);
      return new Promise(() => {});
    });
    const pending = withTimeout(slow, 500).execute(request);
    await vi.advanceTimersByTimeAsync(500);

    expect(await pending).toEqual({ ok: false, error: { kind: 'timeout', limitMs: 500 } });
    expect(signals[0]?.aborted).toBe(true);
  });

  it('uses the shorter of its limit and the request limit', async () => {
    vi.useFakeTimers();
    const pending = withTimeout(
      fakeRunner('pyodide', () => new Promise(() => {})),
      5000,
    ).execute({
      ...request,
      timeoutMs: 100,
    });
    await vi.advanceTimersByTimeAsync(100);

    expect(await pending).toEqual({ ok: false, error: { kind: 'timeout', limitMs: 100 } });
  });
});

describe('withCache', () => {
  it('runs identical requests once', async () => {
    const inner = fakeRunner('sandbox-go');
    const runner = withCache(inner, new MemoryCache());

    const first = await runner.execute(request);
    const second = await runner.execute({
      ...request,
      files: [{ name: 'main.py', content: 'print(1)' }],
    });

    expect(second).toEqual(first);
    expect(inner.calls).toHaveLength(1);
  });

  it('keys on files and stdin', async () => {
    const inner = fakeRunner('sandbox-go');
    const runner = withCache(inner, new MemoryCache());

    await runner.execute(request);
    await runner.execute({ ...request, stdin: 'x' });
    await runner.execute({ files: [{ name: 'main.py', content: 'print(2)' }] });

    expect(inner.calls).toHaveLength(3);
  });

  it('does not cache failures', async () => {
    let attempt = 0;
    const inner = fakeRunner('sandbox-go', () =>
      attempt++ === 0
        ? err({ kind: 'unavailable', message: 'down' })
        : ok({ stdout: 'ok', stderr: '', exitCode: 0, durationMs: 1 }),
    );
    const runner = withCache(inner, new MemoryCache());

    expect((await runner.execute(request)).ok).toBe(false);
    expect((await runner.execute(request)).ok).toBe(true);
  });
});
