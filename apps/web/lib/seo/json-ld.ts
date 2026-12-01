/**
 * schema.org structured data (JSON-LD) for courses and breadcrumbs.
 *
 * @packageDocumentation
 */
import type { Course } from '@tuxtorials/content';

import { courseHref, LEVEL_LABELS } from '@/lib/content/format';

/** A JSON-LD document. */
export type JsonLd = Record<string, unknown>;

/**
 * Describes a course as a schema.org `Course`.
 *
 * @param course - Catalogue course.
 * @param baseUrl - Origin of the site.
 * @returns The JSON-LD object.
 */
export function courseJsonLd(course: Course, baseUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    url: `${baseUrl}${courseHref(course.key)}`,
    inLanguage: 'es',
    educationalLevel: LEVEL_LABELS[course.level],
    isAccessibleForFree: true,
    provider: { '@type': 'Organization', name: 'tuxtorials', url: baseUrl },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT1H' },
  };
}

/**
 * Describes a breadcrumb trail as a schema.org `BreadcrumbList`.
 *
 * @param items - Steps with their paths.
 * @param baseUrl - Origin of the site.
 * @returns The JSON-LD object.
 */
export function breadcrumbJsonLd(
  items: { label: string; href: string }[],
  baseUrl: string,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: `${baseUrl}${item.href}`,
    })),
  };
}

/**
 * Serialises JSON-LD for a `<script>` element, escaping `<` so content can
 * never close the tag.
 *
 * @param data - JSON-LD object.
 * @returns Safe JSON text.
 */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
