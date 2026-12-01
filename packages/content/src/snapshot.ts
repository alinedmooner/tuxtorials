/**
 * Plain snapshot of the catalogue, the input of the database index sync.
 * It carries only what the database needs and no content-model types, so
 * the database package does not depend on this one.
 *
 * @packageDocumentation
 */
import type { Catalog, Course } from './catalog.ts';
import type { LessonType, Level } from './schemas.ts';

/** A lesson row. */
export interface SnapshotLesson {
  key: string;
  title: string;
  type: LessonType;
  position: number;
  durationMin: number;
}

/** A module row with its lessons. */
export interface SnapshotModule {
  key: string;
  title: string;
  position: number;
  lessons: SnapshotLesson[];
}

/** A course row with its modules and prerequisites. */
export interface SnapshotCourse {
  key: string;
  track: string;
  title: string;
  level: Level;
  languageVersion: string;
  status: Course['status'];
  prerequisites: string[];
  modules: SnapshotModule[];
}

/** Everything the content index needs. */
export interface CatalogSnapshot {
  /** Courses in catalogue order. */
  courses: SnapshotCourse[];
}

/**
 * Flattens a catalogue into rows. Positions are 1-based and dense, whatever
 * the numeric prefixes of the folders were.
 *
 * @param catalog - Built catalogue.
 * @returns The snapshot.
 */
export function catalogSnapshot(catalog: Catalog): CatalogSnapshot {
  return {
    courses: catalog.tracks.flatMap((track) =>
      track.courses.map((course) => ({
        key: course.key,
        track: track.slug,
        title: course.title,
        level: course.level,
        languageVersion: course.languageVersion,
        status: course.status,
        prerequisites: [...course.prerequisites],
        modules: course.modules.map((chapter, moduleIndex) => ({
          key: chapter.key,
          title: chapter.title,
          position: moduleIndex + 1,
          lessons: chapter.lessons.map((item, lessonIndex) => ({
            key: item.key,
            title: item.title,
            type: item.type,
            position: lessonIndex + 1,
            durationMin: item.duration,
          })),
        })),
      })),
    ),
  };
}
