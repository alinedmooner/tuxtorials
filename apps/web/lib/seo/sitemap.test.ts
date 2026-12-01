/**
 * Specification of the sitemap and llms.txt builders.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { catalogFixture } from '@/test/catalog-fixture';

import { buildLlmsTxt, buildSitemap } from './sitemap';

const BASE = 'https://tuxtorials.dev';

describe('buildSitemap', () => {
  it('lists the home, catalogue, tracks, courses and lessons', () => {
    const urls = buildSitemap(catalogFixture(), BASE).map((entry) => entry.url);

    expect(urls).toEqual([
      `${BASE}/`,
      `${BASE}/cursos`,
      `${BASE}/cursos/go`,
      `${BASE}/cursos/go/fundamentos`,
      `${BASE}/cursos/go/fundamentos/intro/hola`,
      `${BASE}/cursos/go/fundamentos/intro/tipos`,
    ]);
  });

  it('dates lessons with their last review', () => {
    const lesson = buildSitemap(catalogFixture(), BASE).find((entry) =>
      entry.url.endsWith('/hola'),
    );

    expect(lesson?.lastModified).toBe('2026-11-30');
  });
});

describe('buildLlmsTxt', () => {
  it('summarises the catalogue as Markdown with absolute links', () => {
    const text = buildLlmsTxt(catalogFixture(), BASE);

    expect(text).toMatch(/^# tuxtorials\n/);
    expect(text).toContain('## Go');
    expect(text).toContain('### [Fundamentos de Go](https://tuxtorials.dev/cursos/go/fundamentos)');
    expect(text).toContain(
      '- [Hola, Go](https://tuxtorials.dev/cursos/go/fundamentos/intro/hola): Lección de prueba.',
    );
  });
});
