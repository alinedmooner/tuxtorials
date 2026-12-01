/**
 * Specification of the search index builder.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { catalogFixture } from '@/test/catalog-fixture';

import { buildSearchIndexes } from './indexes';

describe('buildSearchIndexes', () => {
  it('indexes every lesson with its URL, course tag and structured data', () => {
    const structuredData = { headings: [], contents: [{ heading: undefined, content: 'Texto' }] };
    const indexes = buildSearchIndexes(catalogFixture(), () => structuredData);

    expect(indexes).toHaveLength(2);
    expect(indexes[0]).toEqual({
      id: 'go/fundamentos/intro/hola',
      url: '/cursos/go/fundamentos/intro/hola',
      title: 'Hola, Go',
      description: 'Lección de prueba.',
      tag: 'go',
      breadcrumbs: ['Go', 'Fundamentos de Go'],
      structuredData,
    });
  });

  it('skips lessons without a compiled document', () => {
    expect(buildSearchIndexes(catalogFixture(), () => undefined)).toEqual([]);
  });
});
