/**
 * Specification of the catalogue builder.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { buildCatalog, type CatalogIssue, type ContentEntry } from './catalog.ts';

/**
 * Returns the issues of a failed build, failing the test if it succeeded.
 *
 * @param result - Build result.
 * @returns The reported issues.
 */
function issuesOf(result: ReturnType<typeof buildCatalog>): CatalogIssue[] {
  if (result.ok) throw new Error('expected the catalogue to be invalid');
  return result.error;
}

/**
 * Builds a lesson entry.
 *
 * @param path - Path segments of the lesson file without extension.
 * @param title - Lesson title.
 * @returns The entry.
 */
function lesson(path: string, title = path): ContentEntry {
  return {
    kind: 'lesson',
    path: path.split('/'),
    data: { title, description: 'D.', duration: 5, type: 'lectura', updatedAt: '2026-12-01' },
  };
}

/**
 * Builds a meta entry.
 *
 * @param path - Directory path.
 * @param data - Meta file content.
 * @returns The entry.
 */
function meta(path: string, data: Record<string, unknown>): ContentEntry {
  return { kind: 'meta', path: path.split('/'), data };
}

/** A small but complete content tree, deliberately unordered. */
const entries: ContentEntry[] = [
  lesson('python/01-fundamentos/02-colecciones/01-listas', 'Listas'),
  lesson('python/01-fundamentos/01-introduccion/02-variables', 'Variables'),
  lesson('python/01-fundamentos/01-introduccion/01-hola-mundo', 'Hola'),
  meta('python', { kind: 'track', title: 'Python', description: 'P.' }),
  meta('python/01-fundamentos', {
    kind: 'course',
    title: 'Fundamentos',
    description: 'F.',
    level: 'basico',
    languageVersion: 'Python 3.14',
  }),
  meta('python/01-fundamentos/01-introduccion', { kind: 'module', title: 'Introducción' }),
  meta('python/01-fundamentos/02-colecciones', { kind: 'module', title: 'Colecciones' }),
  meta('python/02-fastapi', {
    kind: 'course',
    title: 'FastAPI',
    description: 'API.',
    level: 'intermedio',
    languageVersion: 'Python 3.14',
    prerequisites: ['python/fundamentos'],
  }),
  meta('python/02-fastapi/01-rutas', { kind: 'module', title: 'Rutas' }),
  lesson('python/02-fastapi/01-rutas/01-get', 'GET'),
  meta('go', { kind: 'track', title: 'Go', description: 'G.', order: 0 }),
  meta('go/01-fundamentos', {
    kind: 'course',
    title: 'Fundamentos de Go',
    description: 'G.',
    level: 'basico',
    languageVersion: 'Go 1.27',
  }),
  meta('go/01-fundamentos/01-intro', { kind: 'module', title: 'Intro' }),
  lesson('go/01-fundamentos/01-intro/01-hola', 'Hola Go'),
];

describe('buildCatalog', () => {
  it('builds the four-level tree in order with stable keys', () => {
    const result = buildCatalog(entries);
    if (!result.ok) throw new Error(JSON.stringify(result.error));
    const catalog = result.value;

    expect(catalog.tracks.map((track) => track.slug)).toEqual(['go', 'python']);
    const python = catalog.tracks[1]!;
    expect(python.courses.map((course) => course.key)).toEqual([
      'python/fundamentos',
      'python/fastapi',
    ]);
    const fundamentals = python.courses[0]!;
    expect(fundamentals.modules.map((module) => module.slug)).toEqual([
      'introduccion',
      'colecciones',
    ]);
    expect(fundamentals.modules[0]!.lessons.map((item) => item.key)).toEqual([
      'python/fundamentos/introduccion/hola-mundo',
      'python/fundamentos/introduccion/variables',
    ]);
    expect(fundamentals.modules[0]!.lessons[0]).toMatchObject({
      title: 'Hola',
      courseKey: 'python/fundamentos',
      moduleKey: 'python/fundamentos/introduccion',
      sourcePath: ['python', '01-fundamentos', '01-introduccion', '01-hola-mundo'],
    });
  });

  it('indexes courses and lessons by key', () => {
    const result = buildCatalog(entries);
    if (!result.ok) throw new Error('invalid');

    expect(result.value.courses.get('python/fastapi')?.prerequisites).toEqual([
      'python/fundamentos',
    ]);
    expect(result.value.lessons.get('go/fundamentos/intro/hola')?.title).toBe('Hola Go');
    expect(result.value.lessons.size).toBe(5);
  });

  it('reports every problem at once instead of stopping at the first', () => {
    const result = buildCatalog([
      ...entries,
      lesson('python/01-fundamentos/09-huerfano/01-x'),
      lesson('python/demasiado-corto'),
      { ...lesson('python/01-fundamentos/01-introduccion/03-mala'), data: { title: 'Sin campos' } },
      meta('rust', { kind: 'course', title: 'Mal nivel', description: 'X.', level: 'experto' }),
    ]);

    const messages = issuesOf(result)
      .map((issue) => `${issue.path} ${issue.message}`)
      .join('\n');
    expect(messages).toMatch(/09-huerfano.*module meta/);
    expect(messages).toMatch(/demasiado-corto.*track\/course\/module\/lesson/);
    expect(messages).toMatch(/03-mala.*duration/);
    expect(messages).toMatch(/rust.*kind/);
  });

  it('rejects duplicate slugs after stripping order prefixes', () => {
    const result = buildCatalog([
      ...entries,
      lesson('python/01-fundamentos/01-introduccion/05-variables'),
    ]);

    expect(issuesOf(result)[0]!.message).toMatch(/duplicate/);
  });

  it('rejects unknown prerequisites and prerequisite cycles', () => {
    const unknown = buildCatalog(
      entries.map((entry) =>
        entry.path.join('/') === 'python/02-fastapi'
          ? meta('python/02-fastapi', { ...(entry.data as object), prerequisites: ['python/nada'] })
          : entry,
      ),
    );
    expect(issuesOf(unknown)[0]!.message).toMatch(/unknown prerequisite python\/nada/);

    const cycle = buildCatalog(
      entries.map((entry) =>
        entry.path.join('/') === 'python/01-fundamentos'
          ? meta('python/01-fundamentos', {
              ...(entry.data as object),
              prerequisites: ['python/fastapi'],
            })
          : entry,
      ),
    );
    expect(issuesOf(cycle)[0]!.message).toMatch(/cycle/);
  });
});
