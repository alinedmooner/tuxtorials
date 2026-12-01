/**
 * Integration tests of the content index synchronisation.
 *
 * @packageDocumentation
 */
import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { connect, seedUser, truncateAll } from '../../test/helpers.ts';
import { course, coursePrerequisite, lesson } from '../schema/index.ts';
import { ContentIndexRepository, type IndexSnapshot } from './content-index.ts';
import { ProgressRepository } from './progress.ts';

const database = connect();
const index = new ContentIndexRepository(database.db);

/**
 * Builds a snapshot with one course and the given lesson slugs.
 *
 * @param slugs - Lesson slugs of the only module.
 * @param extra - Extra courses.
 * @returns The snapshot.
 */
function snapshot(slugs: string[], extra: IndexSnapshot['courses'] = []): IndexSnapshot {
  return {
    courses: [
      {
        key: 'go/fundamentos',
        track: 'go',
        title: 'Fundamentos de Go',
        level: 'basico',
        languageVersion: 'Go 1.27',
        status: 'published',
        prerequisites: [],
        modules: [
          {
            key: 'go/fundamentos/intro',
            title: 'Intro',
            position: 1,
            lessons: slugs.map((slug, position) => ({
              key: `go/fundamentos/intro/${slug}`,
              title: slug,
              type: 'lectura' as const,
              position: position + 1,
              durationMin: 5,
            })),
          },
        ],
      },
      ...extra,
    ],
  };
}

describe('ContentIndexRepository.sync', () => {
  beforeEach(async () => {
    await truncateAll(database);
  });
  afterAll(async () => {
    await database.close();
  });

  it('indexes courses, modules and lessons', async () => {
    const report = await index.sync(snapshot(['hola', 'tipos']));

    expect(report).toEqual({
      courses: 1,
      modules: 1,
      lessons: 2,
      archivedCourses: 0,
      deactivatedLessons: 0,
    });
    expect((await database.db.select().from(lesson)).map((row) => row.key).toSorted()).toEqual([
      'go/fundamentos/intro/hola',
      'go/fundamentos/intro/tipos',
    ]);
  });

  it('is idempotent and keeps ids stable', async () => {
    await index.sync(snapshot(['hola']));
    const [before] = await database.db.select().from(lesson);
    await index.sync(snapshot(['hola']));
    const after = await database.db.select().from(lesson);

    expect(after).toHaveLength(1);
    expect(after[0]?.id).toBe(before?.id);
  });

  it('updates titles and positions in place', async () => {
    await index.sync(snapshot(['hola', 'tipos']));
    await index.sync(snapshot(['tipos', 'hola']));

    const [tipos] = await database.db
      .select()
      .from(lesson)
      .where(eq(lesson.key, 'go/fundamentos/intro/tipos'));
    expect(tipos?.position).toBe(1);
  });

  it('deactivates removed lessons without losing learner progress', async () => {
    const userId = await seedUser(database);
    await index.sync(snapshot(['hola', 'tipos']));
    await new ProgressRepository(database.db).complete(userId, 'go/fundamentos/intro/tipos');

    const report = await index.sync(snapshot(['hola']));

    expect(report.deactivatedLessons).toBe(1);
    const [removed] = await database.db
      .select()
      .from(lesson)
      .where(eq(lesson.key, 'go/fundamentos/intro/tipos'));
    expect(removed?.active).toBe(false);
    expect(
      await new ProgressRepository(database.db).completedLessonKeys(userId, 'go/fundamentos'),
    ).toEqual(['go/fundamentos/intro/tipos']);
  });

  it('stores prerequisites and archives courses that disappear', async () => {
    const fastapi = {
      key: 'go/web',
      track: 'go',
      title: 'Web',
      level: 'intermedio' as const,
      languageVersion: 'Go 1.27',
      status: 'published' as const,
      prerequisites: ['go/fundamentos'],
      modules: [],
    };
    await index.sync(snapshot(['hola'], [fastapi]));
    expect(await database.db.select().from(coursePrerequisite)).toHaveLength(1);

    const report = await index.sync(snapshot(['hola']));

    expect(report.archivedCourses).toBe(1);
    const [archived] = await database.db.select().from(course).where(eq(course.key, 'go/web'));
    expect(archived?.status).toBe('archived');
    expect(await database.db.select().from(coursePrerequisite)).toHaveLength(0);
  });
});
