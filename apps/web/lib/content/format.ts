/**
 * Display helpers for the catalogue: Spanish labels and URLs built from the
 * stable content keys.
 *
 * @packageDocumentation
 */
import type { LessonType, Level } from '@tuxtorials/content';
import type { Route } from 'next';

/** Root of the catalogue URLs. */
const BASE = '/cursos';

/** Spanish names of the course levels. */
export const LEVEL_LABELS: Record<Level, string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

/** Spanish names of the lesson types. */
export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  lectura: 'Lectura',
  ejercicio: 'Ejercicio',
  quiz: 'Cuestionario',
  video: 'Vídeo',
};

/**
 * URL of a track page.
 *
 * @param slug - Track slug.
 * @returns The route.
 */
export function trackHref(slug: string): Route {
  return `${BASE}/${slug}` as Route;
}

/**
 * URL of a course page.
 *
 * @param key - Course key, `track/course`.
 * @returns The route.
 */
export function courseHref(key: string): Route {
  return `${BASE}/${key}` as Route;
}

/**
 * URL of a lesson page.
 *
 * @param key - Lesson key, `track/course/module/lesson`.
 * @returns The route.
 */
export function lessonHref(key: string): Route {
  return `${BASE}/${key}` as Route;
}

/**
 * Formats the metadata line of a lesson.
 *
 * @param lesson - The lesson fields shown.
 * @param lesson.duration - Minutes.
 * @param lesson.type - Lesson type.
 * @param lesson.languageVersion - Optional language version.
 * @returns e.g. `10 min · Ejercicio · Python 3.14`.
 */
export function formatLessonMeta(lesson: {
  duration: number;
  type: LessonType;
  languageVersion?: string | undefined;
}): string {
  return [`${lesson.duration} min`, LESSON_TYPE_LABELS[lesson.type], lesson.languageVersion]
    .filter(Boolean)
    .join(' · ');
}
