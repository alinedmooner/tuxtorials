/**
 * Starts a disposable, migrated Postgres 18 and shares its URL with the
 * tests through `inject('databaseUrl')`.
 *
 * @packageDocumentation
 */
import type { TestProject } from 'vitest/node';

import { startTestDatabase } from '../src/testing.ts';

declare module 'vitest' {
  /** Values provided by the global setup. */
  export interface ProvidedContext {
    /** Connection URL of the test database. */
    databaseUrl: string;
  }
}

/**
 * Starts the database before any test file runs.
 *
 * @param project - Vitest project, used to provide the URL.
 * @returns The teardown function.
 */
export default async function setup(project: TestProject) {
  const database = await startTestDatabase();
  project.provide('databaseUrl', database.url);
  return database.stop;
}
