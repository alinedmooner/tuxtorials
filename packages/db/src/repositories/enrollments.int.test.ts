/**
 * Integration tests of the enrolment repository.
 *
 * @packageDocumentation
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { connect, seedCourse, seedUser, truncateAll } from '../../test/helpers.ts';
import { EnrollmentRepository } from './enrollments.ts';

const database = connect();
const enrollments = new EnrollmentRepository(database.db);

describe('EnrollmentRepository', () => {
  beforeEach(async () => {
    await truncateAll(database);
  });
  afterAll(async () => {
    await database.close();
  });

  it('enrols a learner once, however many times they press the button', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);

    await enrollments.enroll(userId, 'go/fundamentos');
    await enrollments.enroll(userId, 'go/fundamentos');

    expect(await enrollments.isEnrolled(userId, 'go/fundamentos')).toBe(true);
    expect(await enrollments.listCourseKeys(userId)).toEqual(['go/fundamentos']);
  });

  it('is not enrolled by default', async () => {
    const userId = await seedUser(database);
    await seedCourse(database);

    expect(await enrollments.isEnrolled(userId, 'go/fundamentos')).toBe(false);
  });

  it('refuses unknown courses', async () => {
    const userId = await seedUser(database);

    await expect(enrollments.enroll(userId, 'cobol/fundamentos')).rejects.toThrow(/Unknown course/);
  });
});
