/**
 * Specification of the content schemas.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { lessonFrontmatterSchema, metaSchema } from './schemas.ts';

/** Minimal valid reading lesson. */
const reading = {
  title: 'Hola, mundo',
  description: 'Tu primer programa.',
  duration: 5,
  type: 'lectura',
  updatedAt: '2026-12-01',
};

describe('lessonFrontmatterSchema', () => {
  it('accepts a reading lesson without a runtime', () => {
    expect(lessonFrontmatterSchema.parse(reading)).toMatchObject({ type: 'lectura', duration: 5 });
  });

  it('requires a runtime and starter code for exercises', () => {
    const result = lessonFrontmatterSchema.safeParse({ ...reading, type: 'ejercicio' });

    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toMatch(/runtime/);
    expect(JSON.stringify(result.error?.issues)).toMatch(/exercise/);
  });

  it('accepts an exercise with a runtime and starter code', () => {
    const lesson = lessonFrontmatterSchema.parse({
      ...reading,
      type: 'ejercicio',
      runtime: 'pyodide',
      languageVersion: 'Python 3.14',
      exercise: { starter: 'print("hola")', tests: [{ name: 'saluda', stdout: 'hola\n' }] },
    });

    expect(lesson.runtime).toBe('pyodide');
    expect(lesson.exercise?.tests).toHaveLength(1);
  });

  it('rejects unknown runtimes and non-positive durations', () => {
    expect(lessonFrontmatterSchema.safeParse({ ...reading, runtime: 'cobol' }).success).toBe(false);
    expect(lessonFrontmatterSchema.safeParse({ ...reading, duration: 0 }).success).toBe(false);
  });

  it('requires an ISO date for updatedAt', () => {
    expect(lessonFrontmatterSchema.safeParse({ ...reading, updatedAt: 'ayer' }).success).toBe(
      false,
    );
  });
});

describe('metaSchema', () => {
  it('validates track, course and module metadata', () => {
    expect(
      metaSchema.parse({ kind: 'track', title: 'Python', description: 'Lenguaje.' }).kind,
    ).toBe('track');
    expect(
      metaSchema.parse({
        kind: 'course',
        title: 'Fundamentos',
        description: 'Desde cero.',
        level: 'basico',
        languageVersion: 'Python 3.14',
      }),
    ).toMatchObject({ prerequisites: [], status: 'published' });
    expect(metaSchema.parse({ kind: 'module', title: 'Introducción' }).kind).toBe('module');
  });

  it('requires a level on courses', () => {
    expect(metaSchema.safeParse({ kind: 'course', title: 'X', description: 'Y.' }).success).toBe(
      false,
    );
  });

  it('keeps fumadocs page ordering fields', () => {
    expect(metaSchema.parse({ kind: 'module', title: 'M', pages: ['a', 'b'] }).pages).toEqual([
      'a',
      'b',
    ]);
  });
});
