/**
 * Specification of the post-authentication redirect guard.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { safeNextPath } from './auth-forms';

describe('safeNextPath', () => {
  it('keeps same-site paths and defaults to the dashboard', () => {
    expect(safeNextPath('/cursos/go/fundamentos')).toBe('/cursos/go/fundamentos');
    expect(safeNextPath(null)).toBe('/panel');
  });

  it('refuses open redirects', () => {
    expect(safeNextPath('https://evil.test')).toBe('/panel');
    expect(safeNextPath('//evil.test')).toBe('/panel');
  });
});
