/**
 * Path segments of the content tree.
 *
 * Folders and files may carry a numeric prefix (`02-variables`) that sets
 * their reading order without leaking into URLs: the slug is `variables`.
 *
 * @packageDocumentation
 */

/** A parsed path segment. */
export interface Segment {
  /** Reading order; segments without a prefix sort last. */
  order: number;
  /** URL slug. */
  slug: string;
}

/** `NN-slug` or `slug`, lowercase ASCII words joined by hyphens. */
const SEGMENT = /^(?:(\d+)-)?([a-z0-9]+(?:-[a-z0-9]+)*)$/;

/**
 * Parses a folder or file name of the content tree.
 *
 * @param name - Folder name or file name without extension.
 * @returns The order and the slug.
 * @throws Error when the name is not url-safe.
 *
 * @example
 * ```ts
 * parseSegment('02-variables'); // { order: 2, slug: 'variables' }
 * ```
 */
export function parseSegment(name: string): Segment {
  const match = SEGMENT.exec(name);
  if (!match?.[2]) {
    throw new Error(`"${name}" is not a url-safe segment (use lowercase words joined by hyphens)`);
  }
  return {
    order: match[1] === undefined ? Number.POSITIVE_INFINITY : Number(match[1]),
    slug: match[2],
  };
}
