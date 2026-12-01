/**
 * Database client factory (postgres.js + Drizzle).
 *
 * @packageDocumentation
 */
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema/index.ts';

/** Drizzle database with the full schema. */
export type Db = PostgresJsDatabase<typeof schema>;

/** A database handle and the function that closes its pool. */
export interface Database {
  /** Query builder. */
  db: Db;
  /** Closes the connection pool. */
  close: () => Promise<void>;
}

/**
 * Connects to Postgres.
 *
 * @param url - Connection URL.
 * @param options - Pool options.
 * @param options.max - Maximum connections in the pool.
 * @returns The database handle.
 */
export function createDatabase(url: string, options: { max?: number } = {}): Database {
  const client = postgres(url, { max: options.max ?? 10, onnotice: () => {} });
  return {
    db: drizzle({ client, schema, casing: 'snake_case' }),
    close: () => client.end({ timeout: 5 }),
  };
}
