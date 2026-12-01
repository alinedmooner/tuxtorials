/**
 * Vitest configuration for `@tuxtorials/db`. Integration tests share one
 * Postgres 18 container started by the global setup (Docker required).
 *
 * @packageDocumentation
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    globalSetup: ['./test/global-setup.ts'],
    hookTimeout: 120_000,
    testTimeout: 30_000,
    // Test files share one database; run them one at a time.
    fileParallelism: false,
  },
});
