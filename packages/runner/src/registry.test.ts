/**
 * Specification of the runner registry.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { RunnerRegistry } from './registry.ts';
import { fakeRunner } from './testing.ts';

describe('RunnerRegistry', () => {
  it('resolves the runner registered for a runtime', () => {
    const python = fakeRunner('pyodide');
    const registry = new RunnerRegistry().register(python).register(fakeRunner('browser-ts'));

    const result = registry.resolve('pyodide');
    expect(result).toEqual({ ok: true, value: python });
    expect(registry.runtimes()).toEqual(['pyodide', 'browser-ts']);
  });

  it('reports an unavailable runtime instead of throwing', () => {
    expect(new RunnerRegistry().resolve('sandbox-rust')).toEqual({
      ok: false,
      error: { kind: 'unavailable', message: 'No runner for sandbox-rust.' },
    });
  });

  it('refuses two runners for the same runtime', () => {
    const registry = new RunnerRegistry().register(fakeRunner('linux'));

    expect(() => registry.register(fakeRunner('linux'))).toThrow(/already registered/);
  });
});
