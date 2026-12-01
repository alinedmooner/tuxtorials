/**
 * `pnpm --filter @tuxtorials/db db:migrate`: applies the migrations to
 * `DATABASE_URL`. Runs directly on Node (type stripping).
 *
 * @packageDocumentation
 */
import { createDatabase } from './client.ts';
import { runMigrations } from './migrate.ts';

const url = process.env['DATABASE_URL'];
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const database = createDatabase(url, { max: 1 });
await runMigrations(database.db);
await database.close();
console.info('Database migrated.');
