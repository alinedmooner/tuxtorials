/**
 * Fixed-window rate limiter stored in Postgres, so every server instance
 * shares the same budget. One atomic upsert per hit: the window starts at the
 * first hit and an expired window restarts the counter.
 *
 * @packageDocumentation
 */
import { sql } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { rateLimit } from '../schema/index.ts';

/** Options of {@link PostgresRateLimiter}. */
export interface PostgresRateLimiterOptions {
  /** Hits allowed per window. */
  limit: number;
  /** Window length. */
  windowMs: number;
  /** Clock, injectable for tests. */
  now?: () => number;
}

/** Rate limiter backed by the `rate_limit` table. */
export class PostgresRateLimiter {
  readonly #db: Db;
  readonly #limit: number;
  readonly #windowMs: number;
  readonly #now: () => number;

  /**
   * Creates the limiter.
   *
   * @param db - Database.
   * @param options - See {@link PostgresRateLimiterOptions}.
   */
  constructor(db: Db, { limit, windowMs, now = Date.now }: PostgresRateLimiterOptions) {
    this.#db = db;
    this.#limit = limit;
    this.#windowMs = windowMs;
    this.#now = now;
  }

  /**
   * Consumes one hit for a key.
   *
   * @param key - Budget key.
   * @returns Whether it is allowed and when the budget refills.
   */
  async consume(key: string): Promise<{ allowed: boolean; retryAfterMs: number }> {
    const now = new Date(this.#now());
    const windowSeconds = this.#windowMs / 1000;
    // The window starts at the first hit; an expired window restarts at now.
    const expired = sql`excluded.window_start - ${rateLimit.windowStart} >= make_interval(secs => ${windowSeconds})`;
    const [row] = await this.#db
      .insert(rateLimit)
      .values({ key, windowStart: now, count: 1 })
      .onConflictDoUpdate({
        target: rateLimit.key,
        set: {
          count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
          windowStart: sql`case when ${expired} then excluded.window_start else ${rateLimit.windowStart} end`,
        },
      })
      .returning({ count: rateLimit.count, windowStart: rateLimit.windowStart });
    const count = row?.count ?? 1;
    const start = row?.windowStart.getTime() ?? now.getTime();
    return count <= this.#limit
      ? { allowed: true, retryAfterMs: 0 }
      : { allowed: false, retryAfterMs: start + this.#windowMs - now.getTime() };
  }
}
