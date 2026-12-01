/**
 * Vitest configuration for `@tuxtorials/result`.
 *
 * @packageDocumentation
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
