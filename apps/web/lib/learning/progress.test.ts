/**
 * Specification of the progress summaries.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { catalogFixture } from '@/test/catalog-fixture';

import { summariseCourse } from './progress';

describe('summariseCourse', () => {
  it('reports progress and the lesson to continue with', () => {
    const summary = summariseCourse(catalogFixture(), 'go/fundamentos', [
      'go/fundamentos/intro/hola',
    ]);

    expect(summary).toEqual({
      courseKey: 'go/fundamentos',
      title: 'Fundamentos de Go',
      completed: 1,
      total: 2,
      percent: 50,
      next: { key: 'go/fundamentos/intro/tipos', title: 'Tipos' },
    });
  });

  it('has no next lesson when the course is finished', () => {
    const summary = summariseCourse(catalogFixture(), 'go/fundamentos', [
      'go/fundamentos/intro/hola',
      'go/fundamentos/intro/tipos',
    ]);

    expect(summary?.percent).toBe(100);
    expect(summary?.next).toBeNull();
  });

  it('ignores completions of lessons that no longer exist', () => {
    expect(
      summariseCourse(catalogFixture(), 'go/fundamentos', ['go/fundamentos/intro/borrada'])
        ?.completed,
    ).toBe(0);
  });

  it('returns null for unknown courses', () => {
    expect(summariseCourse(catalogFixture(), 'cobol/x', [])).toBeNull();
  });
});
