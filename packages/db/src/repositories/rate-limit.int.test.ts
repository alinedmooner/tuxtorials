/**
 * Integration tests of the Postgres rate limiter.
 *
 * @packageDocumentation
 */
import { sql } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { connect } from '../../test/helpers.ts';
import { PostgresRateLimiter } from './rate-limit.ts';

const database = connect();

describe('PostgresRateLimiter', () => {
  beforeEach(async () => {
    await database.db.execute(sql`TRUNCATE rate_limit`);
  });
  afterAll(async () => {
    await database.close();
  });

  it('allows a number of hits per window and key, shared across instances', async () => {
    let now = 1_000_000;
    const first = new PostgresRateLimiter(database.db, {
      limit: 2,
      windowMs: 60_000,
      now: () => now,
    });
    const second = new PostgresRateLimiter(database.db, {
      limit: 2,
      windowMs: 60_000,
      now: () => now,
    });

    expect((await first.consume('u1')).allowed).toBe(true);
    expect((await second.consume('u1')).allowed).toBe(true);
    expect(await first.consume('u1')).toEqual({ allowed: false, retryAfterMs: 60_000 });
    expect((await first.consume('u2')).allowed).toBe(true);

    now += 60_000;
    expect((await second.consume('u1')).allowed).toBe(true);
  });

  it('counts concurrent hits atomically', async () => {
    const limiter = new PostgresRateLimiter(database.db, {
      limit: 5,
      windowMs: 60_000,
      now: () => 0,
    });
    const decisions = await Promise.all(Array.from({ length: 10 }, () => limiter.consume('burst')));

    expect(decisions.filter((decision) => decision.allowed)).toHaveLength(5);
  });
});
