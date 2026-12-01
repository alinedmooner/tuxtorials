/**
 * Content index synchronisation: mirrors the content snapshot into the
 * `course`, `module`, `lesson` and `course_prerequisite` tables.
 *
 * The sync is an idempotent pipeline inside one transaction (Unit of Work):
 * upsert by stable key → deactivate or archive what disappeared → rebuild
 * the prerequisite graph. Rows are never deleted, so learner progress on a
 * removed lesson survives.
 *
 * @packageDocumentation
 */
// Inside a transaction every query shares one connection, and each module
// and lesson needs its parent's id: the loops are sequential by design.
/* oxlint-disable eslint/no-await-in-loop */
import { and, eq, notInArray, sql } from 'drizzle-orm';

import type { Db } from '../client.ts';
import { course, courseModule, coursePrerequisite, lesson } from '../schema/index.ts';

/** A lesson to index. */
export interface IndexLesson {
  key: string;
  title: string;
  type: 'lectura' | 'ejercicio' | 'quiz' | 'video';
  position: number;
  durationMin: number;
}

/** A module to index. */
export interface IndexModule {
  key: string;
  title: string;
  position: number;
  lessons: IndexLesson[];
}

/** A course to index. */
export interface IndexCourse {
  key: string;
  track: string;
  title: string;
  level: 'basico' | 'intermedio' | 'avanzado';
  languageVersion: string;
  status: 'draft' | 'published';
  prerequisites: string[];
  modules: IndexModule[];
}

/** The whole content to index (structurally a `CatalogSnapshot`). */
export interface IndexSnapshot {
  /** Every course of the content. */
  courses: IndexCourse[];
}

/** What a sync changed. */
export interface SyncReport {
  /** Courses upserted. */
  courses: number;
  /** Modules upserted. */
  modules: number;
  /** Lessons upserted. */
  lessons: number;
  /** Courses no longer in the content, now archived. */
  archivedCourses: number;
  /** Lessons no longer in the content, now inactive. */
  deactivatedLessons: number;
}

/** Writes the content index. */
export class ContentIndexRepository {
  readonly #db: Db;

  /**
   * Creates the repository.
   *
   * @param db - Database.
   */
  constructor(db: Db) {
    this.#db = db;
  }

  /**
   * Mirrors a snapshot into the database.
   *
   * @param snapshot - Content to index.
   * @returns What changed.
   */
  async sync(snapshot: IndexSnapshot): Promise<SyncReport> {
    return this.#db.transaction(async (tx) => {
      const report: SyncReport = {
        courses: 0,
        modules: 0,
        lessons: 0,
        archivedCourses: 0,
        deactivatedLessons: 0,
      };
      const courseIds = new Map<string, string>();
      const lessonKeys: string[] = [];

      for (const item of snapshot.courses) {
        const [row] = await tx
          .insert(course)
          .values({
            key: item.key,
            track: item.track,
            title: item.title,
            level: item.level,
            languageVersion: item.languageVersion,
            status: item.status,
          })
          .onConflictDoUpdate({
            target: course.key,
            set: {
              track: item.track,
              title: item.title,
              level: item.level,
              languageVersion: item.languageVersion,
              status: item.status,
            },
          })
          .returning({ id: course.id });
        if (!row) throw new Error(`Could not index course ${item.key}.`);
        courseIds.set(item.key, row.id);
        report.courses++;

        for (const chapter of item.modules) {
          const [moduleRow] = await tx
            .insert(courseModule)
            .values({
              courseId: row.id,
              key: chapter.key,
              title: chapter.title,
              position: chapter.position,
            })
            .onConflictDoUpdate({
              target: courseModule.key,
              set: { courseId: row.id, title: chapter.title, position: chapter.position },
            })
            .returning({ id: courseModule.id });
          if (!moduleRow) throw new Error(`Could not index module ${chapter.key}.`);
          report.modules++;

          for (const entry of chapter.lessons) {
            await tx
              .insert(lesson)
              .values({ moduleId: moduleRow.id, ...entry, active: true })
              .onConflictDoUpdate({
                target: lesson.key,
                set: {
                  moduleId: moduleRow.id,
                  title: entry.title,
                  type: entry.type,
                  position: entry.position,
                  durationMin: entry.durationMin,
                  active: true,
                },
              });
            lessonKeys.push(entry.key);
            report.lessons++;
          }
        }
      }

      const indexedCourseKeys = [...courseIds.keys()];
      const archived = await tx
        .update(course)
        .set({ status: 'archived' })
        .where(
          and(
            indexedCourseKeys.length > 0 ? notInArray(course.key, indexedCourseKeys) : sql`true`,
            sql`${course.status} <> 'archived'`,
          ),
        )
        .returning({ id: course.id });
      report.archivedCourses = archived.length;

      const deactivated = await tx
        .update(lesson)
        .set({ active: false })
        .where(
          and(
            lessonKeys.length > 0 ? notInArray(lesson.key, lessonKeys) : sql`true`,
            eq(lesson.active, true),
          ),
        )
        .returning({ id: lesson.id });
      report.deactivatedLessons = deactivated.length;

      // The prerequisite graph is small; rebuild it from scratch.
      await tx.delete(coursePrerequisite);
      const edges = snapshot.courses.flatMap((item) =>
        item.prerequisites
          .map((required) => ({
            courseId: courseIds.get(item.key),
            requiresCourseId: courseIds.get(required),
          }))
          .filter(
            (edge): edge is { courseId: string; requiresCourseId: string } =>
              edge.courseId !== undefined && edge.requiresCourseId !== undefined,
          ),
      );
      if (edges.length > 0) await tx.insert(coursePrerequisite).values(edges);

      return report;
    });
  }
}
