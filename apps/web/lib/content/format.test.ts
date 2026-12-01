/**
 * Specification of the content labels and URLs.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import {
  courseHref,
  formatLessonMeta,
  LESSON_TYPE_LABELS,
  LEVEL_LABELS,
  lessonHref,
  trackHref,
} from './format';

describe('content format', () => {
  it('builds catalogue URLs from keys', () => {
    expect(trackHref('python')).toBe('/cursos/python');
    expect(courseHref('python/fundamentos')).toBe('/cursos/python/fundamentos');
    expect(lessonHref('python/fundamentos/introduccion/hola-mundo')).toBe(
      '/cursos/python/fundamentos/introduccion/hola-mundo',
    );
  });

  it('labels levels and lesson types in Spanish', () => {
    expect(LEVEL_LABELS.basico).toBe('Básico');
    expect(LESSON_TYPE_LABELS.ejercicio).toBe('Ejercicio');
  });

  it('formats the lesson metadata line with the middle dot', () => {
    expect(
      formatLessonMeta({ duration: 10, type: 'ejercicio', languageVersion: 'Python 3.14' }),
    ).toBe('10 min · Ejercicio · Python 3.14');
    expect(formatLessonMeta({ duration: 6, type: 'lectura' })).toBe('6 min · Lectura');
  });
});
