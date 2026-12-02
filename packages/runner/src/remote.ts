/**
 * Remote runner: the browser side of server execution. It posts the program
 * to the app's `/api/run` endpoint, which authenticates the learner, applies
 * the rate limit and runs the sandbox.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import { err, type Result } from '@tuxtorials/result';

import type { ExecuteRequest, ExecutionOutput, Runner, RunError } from './types.ts';

/** Runs programs through the app's execution endpoint. */
export class RemoteRunner implements Runner {
  readonly runtime: Runtime;
  readonly #endpoint: string;
  readonly #fetch: typeof fetch;

  /**
   * Creates the runner.
   *
   * @param runtime - Runtime served by the endpoint.
   * @param endpoint - Execution endpoint.
   * @param fetchFn - `fetch`, injectable for tests.
   */
  constructor(
    runtime: Runtime,
    endpoint = '/api/run',
    fetchFn: typeof fetch = (...args) => fetch(...args),
  ) {
    this.runtime = runtime;
    this.#endpoint = endpoint;
    this.#fetch = fetchFn;
  }

  /**
   * Runs the program on the server.
   *
   * @param request - Files, stdin, limit and signal.
   * @returns The server's result.
   */
  async execute(request: ExecuteRequest): Promise<Result<ExecutionOutput, RunError>> {
    const { signal, ...rest } = request;
    let response: Response;
    try {
      response = await this.#fetch(this.#endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ runtime: this.runtime, ...rest }),
        ...(signal ? { signal } : {}),
      });
    } catch (error) {
      if (signal?.aborted || (error as Error).name === 'AbortError')
        return err({ kind: 'cancelled' });
      return err({ kind: 'unavailable', message: 'No se pudo contactar con el servidor.' });
    }

    if (response.status === 401) return err({ kind: 'unauthorized' });
    if (response.status === 429) {
      const seconds = Number(response.headers.get('retry-after') ?? '60');
      return err({ kind: 'rate-limited', retryAfterMs: seconds * 1000 });
    }
    if (!response.ok)
      return err({ kind: 'unavailable', message: `El servidor respondió ${response.status}.` });
    return (await response.json()) as Result<ExecutionOutput, RunError>;
  }
}
