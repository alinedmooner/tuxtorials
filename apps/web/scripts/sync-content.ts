/**
 * `pnpm content:sync`: validates the course content and mirrors it into the
 * database index (courses, modules, lessons, prerequisites). Idempotent; run
 * it after changing content and before starting the app against a database.
 *
 * Runs directly on Node (type stripping).
 *
 * @packageDocumentation
 */
import { fileURLToPath } from 'node:url';

import { buildCatalog, catalogSnapshot } from '@tuxtorials/content';
import { readContentEntries } from '@tuxtorials/content/fs';
import { ContentIndexRepository, createDatabase } from '@tuxtorials/db';

const url = process.env['DATABASE_URL'];
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const contentDir = fileURLToPath(new URL('../../../content/es', import.meta.url));
const catalog = buildCatalog(await readContentEntries(contentDir));
if (!catalog.ok) {
  console.error('Invalid course content:');
  for (const issue of catalog.error) console.error(`  ${issue.path}: ${issue.message}`);
  process.exit(1);
}

const database = createDatabase(url, { max: 1 });
try {
  const report = await new ContentIndexRepository(database.db).sync(catalogSnapshot(catalog.value));
  console.info(
    `Content index synced: ${report.courses} courses, ${report.modules} modules, ${report.lessons} lessons` +
      ` (${report.archivedCourses} archived, ${report.deactivatedLessons} deactivated).`,
  );
} finally {
  await database.close();
}
