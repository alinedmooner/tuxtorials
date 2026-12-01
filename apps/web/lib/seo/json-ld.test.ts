/**
 * Specification of the structured data builders.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { catalogFixture } from '@/test/catalog-fixture';

import { breadcrumbJsonLd, courseJsonLd, serializeJsonLd } from './json-ld';

const BASE = 'https://tuxtorials.dev';

describe('structured data', () => {
  it('describes a course with schema.org Course', () => {
    const course = catalogFixture().courses.get('go/fundamentos')!;

    expect(courseJsonLd(course, BASE)).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Fundamentos de Go',
      description: 'Desde cero.',
      url: `${BASE}/cursos/go/fundamentos`,
      inLanguage: 'es',
      educationalLevel: 'Básico',
      provider: { '@type': 'Organization', name: 'tuxtorials' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
    });
  });

  it('describes a breadcrumb trail with absolute URLs', () => {
    expect(
      breadcrumbJsonLd(
        [
          { label: 'Cursos', href: '/cursos' },
          { label: 'Hola, Go', href: '/cursos/go/fundamentos/intro/hola' },
        ],
        BASE,
      ),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Cursos', item: `${BASE}/cursos` },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Hola, Go',
          item: `${BASE}/cursos/go/fundamentos/intro/hola`,
        },
      ],
    });
  });

  it('serialises safely inside a script tag', () => {
    expect(serializeJsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain(
      '</script>',
    );
  });
});
