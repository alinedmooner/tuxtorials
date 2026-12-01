/**
 * Specification of the fumadocs → catalogue adapter.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { toContentEntries } from './adapter';

describe('toContentEntries', () => {
  it('turns fumadocs docs and meta files into catalogue entries', () => {
    const entries = toContentEntries({
      docs: [
        {
          info: { path: 'python/01-fundamentos/01-intro/01-hola.mdx' },
          title: 'Hola',
          duration: 5,
          body: () => null,
          toc: [],
        },
      ],
      meta: [{ info: { path: 'python/01-fundamentos/meta.json' }, kind: 'course', title: 'F' }],
    });

    expect(entries).toEqual([
      { kind: 'meta', path: ['python', '01-fundamentos'], data: { kind: 'course', title: 'F' } },
      {
        kind: 'lesson',
        path: ['python', '01-fundamentos', '01-intro', '01-hola'],
        data: { title: 'Hola', duration: 5 },
      },
    ]);
  });

  it('normalises Windows path separators', () => {
    const [entry] = toContentEntries({
      docs: [],
      meta: [{ info: { path: 'go\\meta.json' }, kind: 'track' }],
    });

    expect(entry?.path).toEqual(['go']);
  });
});
