/**
 * Small catalogue shared by the web app's unit tests.
 *
 * @packageDocumentation
 */
import { buildCatalog, type Catalog, type ContentEntry } from '@tuxtorials/content';

/** Lesson frontmatter shared by the fixture lessons. */
const lesson = {
  description: 'Lección de prueba.',
  duration: 5,
  type: 'lectura',
  updatedAt: '2026-11-30',
};

/** Entries of the fixture: one track, one course, one module, two lessons. */
const entries: ContentEntry[] = [
  { kind: 'meta', path: ['go'], data: { kind: 'track', title: 'Go', description: 'Go.' } },
  {
    kind: 'meta',
    path: ['go', '01-fundamentos'],
    data: {
      kind: 'course',
      title: 'Fundamentos de Go',
      description: 'Desde cero.',
      level: 'basico',
      languageVersion: 'Go 1.27',
    },
  },
  {
    kind: 'meta',
    path: ['go', '01-fundamentos', '01-intro'],
    data: { kind: 'module', title: 'Intro' },
  },
  {
    kind: 'lesson',
    path: ['go', '01-fundamentos', '01-intro', '01-hola'],
    data: { ...lesson, title: 'Hola, Go' },
  },
  {
    kind: 'lesson',
    path: ['go', '01-fundamentos', '01-intro', '02-tipos'],
    data: { ...lesson, title: 'Tipos' },
  },
];

/**
 * Builds the fixture catalogue.
 *
 * @returns A valid catalogue.
 */
export function catalogFixture(): Catalog {
  const result = buildCatalog(entries);
  if (!result.ok) throw new Error('invalid fixture');
  return result.value;
}
