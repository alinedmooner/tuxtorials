/**
 * Database handle of the web app, created once per server process.
 *
 * @packageDocumentation
 */
import 'server-only';

import { createDatabase, type Database } from '@tuxtorials/db';
import { env } from '@tuxtorials/env';

/** Lazily created handle. */
let database: Database | undefined;

/**
 * Returns the shared database handle.
 *
 * @returns The handle.
 */
export function getDatabase(): Database {
  database ??= createDatabase(env.DATABASE_URL);
  return database;
}
