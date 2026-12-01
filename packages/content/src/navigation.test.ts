/**
 * Specification of lesson navigation.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { buildCatalog, type Catalog, type ContentEntry } from './catalog.ts';
import { courseLessons, lessonNeighbours } from './navigation.ts';

/**
 * Builds a catalogue with two modules of two lessons each.
 *
 * @returns The catalogue.
 */
function fixture(): Catalog {
  const lessonData = { description: 'D.', duration: 5, type: 'lectura', updatedAt: '2026-12-01' };
  const entries: ContentEntry[] = [
    { kind: 'meta', path: ['rust'], data: { kind: 'track', title: 'Rust', description: 'R.' } },
    {
      kind: 'meta',
      path: ['rust', 'fundamentos'],
      data: {
        kind: 'course',
        title: 'F',
        description: 'F.',
        level: 'basico',
        languageVersion: 'Rust 1.95',
      },
    },
    { kind: 'meta', path: ['rust', 'fundamentos', '01-a'], data: { kind: 'module', title: 'A' } },
    { kind: 'meta', path: ['rust', 'fundamentos', '02-b'], data: { kind: 'module', title: 'B' } },
    ...['01-a/01-uno', '01-a/02-dos', '02-b/01-tres', '02-b/02-cuatro'].map(
      (path): ContentEntry => ({
        kind: 'lesson',
        path: ['rust', 'fundamentos', ...path.split('/')],
        data: { ...lessonData, title: path },
      }),
    ),
  ];
  const result = buildCatalog(entries);
  if (!result.ok) throw new Error('invalid fixture');
  return result.value;
}

describe('navigation', () => {
  it('lists the lessons of a course in reading order', () => {
    expect(courseLessons(fixture(), 'rust/fundamentos').map((lesson) => lesson.slug)).toEqual([
      'uno',
      'dos',
      'tres',
      'cuatro',
    ]);
  });

  it('links neighbours across module boundaries', () => {
    const { previous, next } = lessonNeighbours(fixture(), 'rust/fundamentos/a/dos');

    expect(previous?.key).toBe('rust/fundamentos/a/uno');
    expect(next?.key).toBe('rust/fundamentos/b/tres');
  });

  it('has no previous lesson at the start and no next one at the end', () => {
    expect(lessonNeighbours(fixture(), 'rust/fundamentos/a/uno').previous).toBeNull();
    expect(lessonNeighbours(fixture(), 'rust/fundamentos/b/cuatro').next).toBeNull();
  });

  it('returns no neighbours for an unknown lesson', () => {
    expect(lessonNeighbours(fixture(), 'rust/x/y/z')).toEqual({ previous: null, next: null });
  });
});
