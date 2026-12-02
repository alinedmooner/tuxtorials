/**
 * Vitest configuration for `@tuxtorials/runner`.
 *
 * @packageDocumentation
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Docker tests pull images and compile; give them room.
    testTimeout: 120_000,
  },
});
