/**
 * Sitemap and `llms.txt` builders, both derived from the catalogue.
 *
 * @packageDocumentation
 */
import type { Catalog } from '@tuxtorials/content';
import type { MetadataRoute } from 'next';

import { courseHref, lessonHref, trackHref } from '@/lib/content/format';

/**
 * Lists every public page.
 *
 * @param catalog - Built catalogue.
 * @param baseUrl - Origin of the site.
 * @returns Sitemap entries in reading order.
 */
export function buildSitemap(catalog: Catalog, baseUrl: string): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [{ url: `${baseUrl}/` }, { url: `${baseUrl}/cursos` }];
  for (const track of catalog.tracks) {
    entries.push({ url: `${baseUrl}${trackHref(track.slug)}` });
    for (const course of track.courses) {
      entries.push({ url: `${baseUrl}${courseHref(course.key)}` });
      for (const lesson of course.modules.flatMap((module) => module.lessons)) {
        entries.push({
          url: `${baseUrl}${lessonHref(lesson.key)}`,
          lastModified: lesson.updatedAt,
        });
      }
    }
  }
  return entries;
}

/**
 * Builds `/llms.txt`: a Markdown map of the catalogue for language models.
 *
 * @param catalog - Built catalogue.
 * @param baseUrl - Origin of the site.
 * @returns Markdown text.
 * @see https://llmstxt.org
 */
export function buildLlmsTxt(catalog: Catalog, baseUrl: string): string {
  const lines = [
    '# tuxtorials',
    '',
    '> Cursos interactivos de programación en español: Java, TypeScript, Python, Go, Rust y Linux.',
    '',
  ];
  for (const track of catalog.tracks) {
    lines.push(`## ${track.title}`, '', track.description, '');
    for (const course of track.courses) {
      lines.push(
        `### [${course.title}](${baseUrl}${courseHref(course.key)})`,
        '',
        course.description,
        '',
      );
      for (const lesson of course.modules.flatMap((module) => module.lessons)) {
        lines.push(
          `- [${lesson.title}](${baseUrl}${lessonHref(lesson.key)}): ${lesson.description}`,
        );
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}
