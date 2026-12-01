/**
 * Vitest configuration for `@tuxtorials/ui`.
 *
 * @packageDocumentation
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
