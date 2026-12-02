/**
 * Specification of the remote runner (browser → /api/run).
 *
 * @packageDocumentation
 */
import { describe, expect, it, vi } from 'vitest';

import { RemoteRunner } from './remote.ts';

/**
 * A runner whose server always answers with a status.
 *
 * @param status - HTTP status.
 * @param headers - Response headers.
 * @returns The runner.
 */
const respond = (status: number, headers: Record<string, string> = {}) =>
  new RemoteRunner('sandbox-go', '/api/run', async () => new Response('{}', { status, headers }));

/** A request reused by the cases. */
const request = {
  files: [{ name: 'Main.java', content: 'void main() {}' }],
  stdin: '1',
  timeoutMs: 5000,
};

describe('RemoteRunner', () => {
  it('posts the program and returns the server result', async () => {
    const value = { stdout: 'hola\n', stderr: '', exitCode: 0, durationMs: 900 };
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ ok: true, value }));
    const runner = new RemoteRunner('sandbox-java', '/api/run', fetchMock);

    expect(await runner.execute(request)).toEqual({ ok: true, value });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/run');
    expect(JSON.parse(String(init?.body))).toEqual({ runtime: 'sandbox-java', ...request });
  });

  it('maps authentication, rate limiting and availability errors', async () => {
    expect(await respond(401).execute(request)).toEqual({
      ok: false,
      error: { kind: 'unauthorized' },
    });
    expect(await respond(429, { 'retry-after': '30' }).execute(request)).toEqual({
      ok: false,
      error: { kind: 'rate-limited', retryAfterMs: 30_000 },
    });
    expect((await respond(503).execute(request)).ok).toBe(false);
  });

  it('reports network failures and passes cancellation through', async () => {
    const failing = new RemoteRunner('linux', '/api/run', async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(await failing.execute(request)).toEqual({
      ok: false,
      error: { kind: 'unavailable', message: 'No se pudo contactar con el servidor.' },
    });

    const controller = new AbortController();
    controller.abort();
    const aborted = new RemoteRunner('linux', '/api/run', async () => {
      throw new DOMException('aborted', 'AbortError');
    });
    expect(await aborted.execute({ ...request, signal: controller.signal })).toEqual({
      ok: false,
      error: { kind: 'cancelled' },
    });
  });
});
