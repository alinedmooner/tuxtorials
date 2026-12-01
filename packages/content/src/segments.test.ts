/**
 * Specification of path segment parsing.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { parseSegment } from './segments.ts';

describe('parseSegment', () => {
  it('splits a numeric order prefix from the slug', () => {
    expect(parseSegment('02-variables')).toEqual({ order: 2, slug: 'variables' });
  });

  it('keeps unprefixed segments last in order', () => {
    expect(parseSegment('django')).toEqual({ order: Number.POSITIVE_INFINITY, slug: 'django' });
  });

  it('rejects segments that are not url-safe', () => {
    expect(() => parseSegment('Hola Mundo')).toThrow(/url-safe/);
    expect(() => parseSegment('01-')).toThrow(/url-safe/);
  });
});
