/**
 * Adapter between the fumadocs-mdx collections and the catalogue builder of
 * `@tuxtorials/content`. It keeps fumadocs details (file info, compiled
 * bodies) out of the content model.
 *
 * @packageDocumentation
 */
import type { ContentEntry } from '@tuxtorials/content';

/** The parts of a fumadocs entry the adapter reads. */
interface FumadocsEntry {
  /** File info; `path` is relative to the collection folder. */
  info: { path: string };
}

/** Fields fumadocs adds to docs that are not frontmatter. */
const NON_FRONTMATTER = new Set([
  'info',
  'body',
  'toc',
  'structuredData',
  '_exports',
  'extractedReferences',
  'getText',
  'getMDAST',
  'lastModified',
]);

/**
 * Splits a collection path into segments, without the file name or extension.
 *
 * @param path - Relative path, with `/` or `\` separators.
 * @returns Path segments.
 */
function segmentsOf(path: string): string[] {
  return path.split(/[\\/]/).filter(Boolean);
}

/**
 * Keeps only the frontmatter (or meta) fields of a fumadocs entry.
 *
 * @param entry - fumadocs entry.
 * @returns The data fields.
 */
function dataOf(entry: FumadocsEntry): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(entry).filter(
      ([field, value]) => !NON_FRONTMATTER.has(field) && typeof value !== 'function',
    ),
  );
}

/**
 * Converts a fumadocs docs collection into catalogue entries.
 *
 * @typeParam Doc - Shape of a compiled document.
 * @typeParam Meta - Shape of a meta file.
 * @param collection - The `docs` and `meta` arrays of a fumadocs collection.
 * @param collection.docs - MDX documents.
 * @param collection.meta - `meta.json` files.
 * @returns Entries for `buildCatalog`, metas first.
 */
export function toContentEntries<
  Doc extends FumadocsEntry,
  Meta extends FumadocsEntry,
>(collection: { docs: readonly Doc[]; meta: readonly Meta[] }): ContentEntry[] {
  return [
    ...collection.meta.map((entry): ContentEntry => ({
      kind: 'meta',
      path: segmentsOf(entry.info.path).slice(0, -1),
      data: dataOf(entry),
    })),
    ...collection.docs.map((entry): ContentEntry => {
      const segments = segmentsOf(entry.info.path);
      const last = segments.length - 1;
      segments[last] = (segments[last] ?? '').replace(/\.mdx?$/, '');
      return { kind: 'lesson', path: segments, data: dataOf(entry) };
    }),
  ];
}
