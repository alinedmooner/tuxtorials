/**
 * Starts a disposable Postgres 18 container, applies the migrations and
 * shares its URL with the tests through `inject('databaseUrl')`.
 *
 * @packageDocumentation
 */
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';

import { createDatabase } from '../src/client.ts';
import { runMigrations } from '../src/migrate.ts';

declare module 'vitest' {
  /** Values provided by the global setup. */
  export interface ProvidedContext {
    /** Connection URL of the test database. */
    databaseUrl: string;
  }
}

/** The running container, stopped in teardown. */
let container: StartedPostgreSqlContainer | undefined;

/**
 * Starts the database before any test file runs.
 *
 * @param project - Vitest project, used to provide the URL.
 * @returns The teardown function.
 */
export default async function setup(project: TestProject) {
  container = await new PostgreSqlContainer('postgres:18-alpine').start();
  const url = container.getConnectionUri();
  const database = createDatabase(url);
  await runMigrations(database.db);
  await database.close();
  project.provide('databaseUrl', url);
  return async () => {
    await container?.stop();
  };
}
