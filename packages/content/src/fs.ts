/**
 * File system adapter: reads a content folder (`content/<locale>`) into
 * {@link ContentEntry} values for the catalogue builder. Used by scripts and
 * tests that run outside the Next.js bundler (database sync, validation).
 *
 * @packageDocumentation
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

import { parse as parseYaml } from 'yaml';

import type { ContentEntry } from './catalog.ts';

/** Frontmatter block at the very start of a file. */
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * Splits an MDX source into its YAML frontmatter and its body.
 *
 * @param source - File content.
 * @returns The parsed frontmatter (empty when absent) and the remaining body.
 */
export function splitFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const match = FRONTMATTER.exec(source);
  if (!match) return { data: {}, body: source };
  const data: unknown = parseYaml(match[1] ?? '');
  return {
    data: data && typeof data === 'object' ? (data as Record<string, unknown>) : {},
    body: source.slice(match[0].length),
  };
}

/**
 * Reads every `meta.json` and `.mdx` lesson under a folder.
 *
 * @param root - Content folder of one locale.
 * @returns Entries with paths relative to `root`.
 */
export async function readContentEntries(root: string): Promise<ContentEntry[]> {
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  const entries = files
    .filter((file) => file.isFile() && (file.name === 'meta.json' || file.name.endsWith('.mdx')))
    .map(async (file): Promise<ContentEntry> => {
      const absolute = join(file.parentPath, file.name);
      const segments = relative(root, absolute).split(sep);
      const source = await readFile(absolute, 'utf8');
      if (file.name === 'meta.json') {
        return { kind: 'meta', path: segments.slice(0, -1), data: JSON.parse(source) as unknown };
      }
      const last = segments.length - 1;
      segments[last] = (segments[last] ?? '').replace(/\.mdx$/, '');
      return { kind: 'lesson', path: segments, data: splitFrontmatter(source).data };
    });
  return Promise.all(entries);
}
