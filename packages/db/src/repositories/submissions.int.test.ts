/**
 * Integration tests of the submission repository.
 *
 * @packageDocumentation
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { connect, seedCourse, seedUser, truncateAll } from '../../test/helpers.ts';
import { SubmissionRepository } from './submissions.ts';

const database = connect();
const submissions = new SubmissionRepository(database.db);

describe('SubmissionRepository', () => {
  beforeEach(async () => {
    await truncateAll(database);
  });
  afterAll(async () => {
    await database.close();
  });

  it('stores graded submissions and returns the latest first', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);
    const lessonKey = 'go/fundamentos/intro/hola';

    await submissions.record({
      userId,
      lessonKey,
      runtime: 'sandbox-go',
      code: 'v1',
      passed: false,
      result: { tests: [] },
    });
    await submissions.record({
      userId,
      lessonKey,
      runtime: 'sandbox-go',
      code: 'v2',
      passed: true,
      result: { tests: [] },
    });

    const history = await submissions.history(userId, lessonKey);
    expect(history.map((item) => item.code)).toEqual(['v2', 'v1']);
    expect(history[0]).toMatchObject({
      passed: true,
      runtime: 'sandbox-go',
      result: { tests: [] },
    });
  });
});
