/**
 * Starts a migrated Postgres 18 for the auth integration tests.
 *
 * @packageDocumentation
 */
import { startTestDatabase } from '@tuxtorials/db/testing';
import type { TestProject } from 'vitest/node';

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
