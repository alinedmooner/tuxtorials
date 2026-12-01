/**
 * Integration tests of the progress repository.
 *
 * @packageDocumentation
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { connect, seedCourse, seedUser, truncateAll } from '../../test/helpers.ts';
import { ProgressRepository } from './progress.ts';

const database = connect();
const progress = new ProgressRepository(database.db);

describe('ProgressRepository', () => {
  beforeEach(async () => {
    await truncateAll(database);
  });
  afterAll(async () => {
    await database.close();
  });

  it('records completed lessons and reports course progress', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);

    await progress.complete(userId, 'go/fundamentos/intro/hola');
    await progress.complete(userId, 'go/fundamentos/intro/hola');
    await progress.complete(userId, 'go/fundamentos/intro/tipos');

    expect(await progress.courseProgress(userId, 'go/fundamentos')).toEqual({
      completed: 2,
      total: 3,
    });
    expect(await progress.completedLessonKeys(userId, 'go/fundamentos')).toEqual([
      'go/fundamentos/intro/hola',
      'go/fundamentos/intro/tipos',
    ]);
  });

  it('keeps the last code of a lesson without completing it', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);

    await progress.saveCode(userId, 'go/fundamentos/intro/slices', 'package main');

    expect(await progress.lastCode(userId, 'go/fundamentos/intro/slices')).toBe('package main');
    expect(await progress.courseProgress(userId, 'go/fundamentos')).toEqual({
      completed: 0,
      total: 3,
    });
  });

  it('keeps the completion when code is saved later', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);

    await progress.complete(userId, 'go/fundamentos/intro/hola', 'v1');
    await progress.saveCode(userId, 'go/fundamentos/intro/hola', 'v2');

    expect(await progress.completedLessonKeys(userId, 'go/fundamentos')).toEqual([
      'go/fundamentos/intro/hola',
    ]);
    expect(await progress.lastCode(userId, 'go/fundamentos/intro/hola')).toBe('v2');
  });

  it('refuses unknown lessons', async () => {
    const userId = await seedUser(database);

    await expect(progress.complete(userId, 'go/x/y/z')).rejects.toThrow(/Unknown lesson/);
  });
});
