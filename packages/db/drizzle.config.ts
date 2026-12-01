/**
 * drizzle-kit configuration: generates SQL migrations from the schema.
 *
 * @packageDocumentation
 */
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './drizzle',
  casing: 'snake_case',
  dbCredentials: {
    url:
      process.env['DATABASE_URL'] ?? 'postgres://tuxtorials:tuxtorials@localhost:5432/tuxtorials',
  },
});
