/**
 * Specification of the catalogue snapshot used to index content in Postgres.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { buildCatalog, type ContentEntry } from './catalog.ts';
import { catalogSnapshot } from './snapshot.ts';

/** Lesson data shared by the fixture. */
const data = {
  description: 'D.',
  duration: 7,
  type: 'ejercicio',
  runtime: 'pyodide',
  updatedAt: '2026-12-01',
  exercise: { starter: '' },
};

/** Two courses, the second requiring the first. */
const entries: ContentEntry[] = [
  { kind: 'meta', path: ['python'], data: { kind: 'track', title: 'Python', description: 'P.' } },
  {
    kind: 'meta',
    path: ['python', '01-fundamentos'],
    data: {
      kind: 'course',
      title: 'Fundamentos',
      description: 'F.',
      level: 'basico',
      languageVersion: 'Python 3.14',
    },
  },
  {
    kind: 'meta',
    path: ['python', '02-fastapi'],
    data: {
      kind: 'course',
      title: 'FastAPI',
      description: 'A.',
      level: 'intermedio',
      languageVersion: 'Python 3.14',
      prerequisites: ['python/fundamentos'],
      status: 'draft',
    },
  },
  {
    kind: 'meta',
    path: ['python', '01-fundamentos', '01-intro'],
    data: { kind: 'module', title: 'Intro' },
  },
  {
    kind: 'lesson',
    path: ['python', '01-fundamentos', '01-intro', '01-hola'],
    data: { ...data, title: 'Hola' },
  },
];

describe('catalogSnapshot', () => {
  it('flattens the catalogue into plain rows with positions', () => {
    const result = buildCatalog(entries);
    if (!result.ok) throw new Error('invalid');

    expect(catalogSnapshot(result.value)).toEqual({
      courses: [
        {
          key: 'python/fundamentos',
          track: 'python',
          title: 'Fundamentos',
          level: 'basico',
          languageVersion: 'Python 3.14',
          status: 'published',
          prerequisites: [],
          modules: [
            {
              key: 'python/fundamentos/intro',
              title: 'Intro',
              position: 1,
              lessons: [
                {
                  key: 'python/fundamentos/intro/hola',
                  title: 'Hola',
                  type: 'ejercicio',
                  position: 1,
                  durationMin: 7,
                },
              ],
            },
          ],
        },
        {
          key: 'python/fastapi',
          track: 'python',
          title: 'FastAPI',
          level: 'intermedio',
          languageVersion: 'Python 3.14',
          status: 'draft',
          prerequisites: ['python/fundamentos'],
          modules: [],
        },
      ],
    });
  });
});
