/**
 * Decorators that add cross-cutting behaviour to any runner without the
 * adapters knowing: hard timeouts and caching by content hash. Rate limiting
 * and authentication wrap the remote runners on the server.
 *
 * @packageDocumentation
 */
import { err, type Result } from '@tuxtorials/result';

import type { ExecuteRequest, ExecutionOutput, RunError, Runner } from './types.ts';

/**
 * Enforces a hard time limit. When it expires the result is a `timeout`
 * error and the request's signal is aborted so the adapter can stop the
 * program (terminate the worker, kill the container).
 *
 * @param runner - Runner to decorate.
 * @param limitMs - Maximum duration; a shorter `timeoutMs` in the request wins.
 * @returns The decorated runner.
 */
export function withTimeout(runner: Runner, limitMs: number): Runner {
  return {
    runtime: runner.runtime,
    execute: async (request) => {
      const limit = Math.min(limitMs, request.timeoutMs ?? limitMs);
      const controller = new AbortController();
      request.signal?.addEventListener('abort', () => controller.abort(request.signal?.reason), {
        once: true,
      });

      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<Result<ExecutionOutput, RunError>>((resolve) => {
        timer = setTimeout(() => {
          controller.abort(new Error('timeout'));
          resolve(err({ kind: 'timeout', limitMs: limit }));
        }, limit);
      });

      try {
        return await Promise.race([
          runner.execute({ ...request, timeoutMs: limit, signal: controller.signal }),
          timeout,
        ]);
      } catch (error) {
        return err({
          kind: 'internal',
          message: error instanceof Error ? error.message : String(error),
        });
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

/** Storage for cached outputs. */
export interface OutputCache {
  /**
   * Reads a cached output.
   *
   * @param key - Content hash.
   * @returns The output, if cached.
   */
  get(key: string): Promise<ExecutionOutput | undefined>;
  /**
   * Stores an output.
   *
   * @param key - Content hash.
   * @param value - Output to keep.
   */
  set(key: string, value: ExecutionOutput): Promise<void>;
}

/** In-memory {@link OutputCache} with a size bound (oldest entries evicted first). */
export class MemoryCache implements OutputCache {
  readonly #entries = new Map<string, ExecutionOutput>();
  readonly #maxEntries: number;

  /**
   * Creates the cache.
   *
   * @param maxEntries - Entries kept before evicting the oldest.
   */
  constructor(maxEntries = 500) {
    this.#maxEntries = maxEntries;
  }

  /**
   * Reads an entry.
   *
   * @param key - Content hash.
   * @returns The output, if present.
   */
  async get(key: string): Promise<ExecutionOutput | undefined> {
    return this.#entries.get(key);
  }

  /**
   * Stores an entry, evicting the oldest when full.
   *
   * @param key - Content hash.
   * @param value - Output.
   */
  async set(key: string, value: ExecutionOutput): Promise<void> {
    this.#entries.set(key, value);
    if (this.#entries.size > this.#maxEntries) {
      const oldest = this.#entries.keys().next().value;
      if (oldest !== undefined) this.#entries.delete(oldest);
    }
  }
}

/**
 * Hashes the parts of a request that determine its output.
 *
 * @param runtime - Runtime, so equal code in two languages never collides.
 * @param request - The request.
 * @returns A hex SHA-256 digest.
 */
async function requestKey(runtime: string, request: ExecuteRequest): Promise<string> {
  const material = JSON.stringify([runtime, request.files, request.stdin ?? '']);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Caches successful outputs by a hash of runtime, files and stdin. Useful for
 * remote runners, where the same starter code is run by many learners.
 *
 * @param runner - Runner to decorate.
 * @param cache - Where outputs are kept.
 * @returns The decorated runner.
 */
export function withCache(runner: Runner, cache: OutputCache): Runner {
  return {
    runtime: runner.runtime,
    execute: async (request) => {
      const key = await requestKey(runner.runtime, request);
      const cached = await cache.get(key);
      if (cached) return { ok: true, value: cached };
      const result = await runner.execute(request);
      if (result.ok) await cache.set(key, result.value);
      return result;
    },
  };
}
