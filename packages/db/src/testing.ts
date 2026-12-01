/**
 * Test support: a disposable Postgres 18 with the migrations applied, for the
 * integration tests of any package that needs a database.
 *
 * @packageDocumentation
 */
import { PostgreSqlContainer } from '@testcontainers/postgresql';

import { createDatabase } from './client.ts';
import { runMigrations } from './migrate.ts';

/** A running test database. */
export interface TestDatabase {
  /** Connection URL. */
  url: string;
  /** Stops and removes the container. */
  stop: () => Promise<void>;
}

/**
 * Starts Postgres 18 in Docker and migrates it.
 *
 * @returns The connection URL and a stop function.
 */
export async function startTestDatabase(): Promise<TestDatabase> {
  const container = await new PostgreSqlContainer('postgres:18-alpine').start();
  const url = container.getConnectionUri();
  const database = createDatabase(url, { max: 1 });
  await runMigrations(database.db);
  await database.close();
  return {
    url,
    stop: async () => {
      await container.stop();
    },
  };
}
