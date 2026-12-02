/**
 * Rate limiting for runners. Remote execution costs real CPU, so every
 * learner gets a budget per window (Decorator over any runner).
 *
 * @packageDocumentation
 */
import { err } from '@tuxtorials/result';

import type { Runner } from './types.ts';

/** Outcome of consuming one unit of budget. */
export interface RateLimitDecision {
  /** Whether the hit is allowed. */
  allowed: boolean;
  /** Milliseconds until the budget refills (when not allowed). */
  retryAfterMs: number;
}

/** A per-key budget. */
export interface RateLimiter {
  /**
   * Consumes one hit for a key.
   *
   * @param key - Usually the user id.
   * @returns Whether it is allowed.
   */
  consume(key: string): Promise<RateLimitDecision>;
}

/** Options of {@link MemoryRateLimiter}. */
export interface MemoryRateLimiterOptions {
  /** Hits allowed per window. */
  limit: number;
  /** Window length. */
  windowMs: number;
  /** Clock, injectable for tests. */
  now?: () => number;
}

/** Fixed-window limiter in process memory (one server instance). */
export class MemoryRateLimiter implements RateLimiter {
  readonly #windows = new Map<string, { start: number; count: number }>();
  readonly #limit: number;
  readonly #windowMs: number;
  readonly #now: () => number;

  /**
   * Creates the limiter.
   *
   * @param options - See {@link MemoryRateLimiterOptions}.
   */
  constructor({ limit, windowMs, now = Date.now }: MemoryRateLimiterOptions) {
    this.#limit = limit;
    this.#windowMs = windowMs;
    this.#now = now;
  }

  /**
   * Consumes one hit.
   *
   * @param key - Budget key.
   * @returns The decision.
   */
  async consume(key: string): Promise<RateLimitDecision> {
    const now = this.#now();
    const current = this.#windows.get(key);
    const window =
      current && now - current.start < this.#windowMs ? current : { start: now, count: 0 };
    window.count++;
    this.#windows.set(key, window);
    return window.count <= this.#limit
      ? { allowed: true, retryAfterMs: 0 }
      : { allowed: false, retryAfterMs: window.start + this.#windowMs - now };
  }
}

/**
 * Charges every execution to a key's budget.
 *
 * @param runner - Runner to protect.
 * @param limiter - Budget store.
 * @param key - Whose budget (the learner's id).
 * @returns The decorated runner.
 */
export function withRateLimit(runner: Runner, limiter: RateLimiter, key: string): Runner {
  return {
    runtime: runner.runtime,
    execute: async (request) => {
      const decision = await limiter.consume(`${runner.runtime}:${key}`);
      if (!decision.allowed)
        return err({ kind: 'rate-limited', retryAfterMs: decision.retryAfterMs });
      return runner.execute(request);
    },
  };
}
