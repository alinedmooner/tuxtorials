/**
 * Specification of the class name joiner.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { cx } from './cx.ts';

describe('cx', () => {
  it('joins truthy class names with a single space', () => {
    expect(cx('al-btn', false, 'al-btn--primary', null, undefined, '', 'extra')).toBe(
      'al-btn al-btn--primary extra',
    );
  });

  it('returns an empty string when nothing is truthy', () => {
    expect(cx(false, null)).toBe('');
  });
});
