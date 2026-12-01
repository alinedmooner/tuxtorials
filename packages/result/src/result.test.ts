/**
 * Specification of the Result helpers.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { err, isErr, isOk, map, ok, unwrap } from './index.ts';

describe('Result', () => {
  it('wraps successes and failures in a discriminated union', () => {
    expect(ok(1)).toEqual({ ok: true, value: 1 });
    expect(err('boom')).toEqual({ ok: false, error: 'boom' });
    expect(isOk(ok(1))).toBe(true);
    expect(isErr(err('x'))).toBe(true);
  });

  it('maps only successful values', () => {
    expect(map(ok(2), (n) => n * 2)).toEqual(ok(4));
    expect(map(err('x'), (n: number) => n * 2)).toEqual(err('x'));
  });

  it('unwraps successes and throws on failures', () => {
    expect(unwrap(ok('v'))).toBe('v');
    expect(() => unwrap(err(new Error('nope')))).toThrow('nope');
    expect(() => unwrap(err('plain'))).toThrow('plain');
  });
});
