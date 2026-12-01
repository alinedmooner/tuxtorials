/**
 * Vitest configuration for `@tuxtorials/auth`. Integration tests run against
 * a disposable Postgres 18 (Docker required).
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
    fileParallelism: false,
  },
});
