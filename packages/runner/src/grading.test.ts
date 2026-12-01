/**
 * Specification of exercise grading.
 *
 * @packageDocumentation
 */
import { err, ok } from '@tuxtorials/result';
import { describe, expect, it } from 'vitest';

import { evaluateTest, runExercise } from './grading.ts';
import { fakeRunner } from './testing.ts';

/** Output with the given stdout. */
const output = (stdout: string) => ({ stdout, stderr: '', exitCode: 0, durationMs: 3 });

describe('evaluateTest', () => {
  it('compares stdout ignoring trailing whitespace and line endings', () => {
    expect(
      evaluateTest({ name: 't', stdout: 'a\nb\n', hidden: false }, output('a\r\nb  \n\n')).passed,
    ).toBe(true);
    expect(
      evaluateTest({ name: 't', stdout: 'a\nb\n', hidden: false }, output('a\nc\n')),
    ).toMatchObject({
      passed: false,
      expected: 'a\nb',
      actual: 'a\nc',
    });
  });

  it('checks containment', () => {
    expect(
      evaluateTest({ name: 't', contains: 'Hola', hidden: false }, output('¡Hola, mundo!')).passed,
    ).toBe(true);
  });

  it('fails when the program exits with an error', () => {
    expect(
      evaluateTest(
        { name: 't', contains: '', hidden: false },
        { ...output(''), exitCode: 1, stderr: 'boom' },
      ),
    ).toMatchObject({ passed: false, actual: 'boom' });
  });

  it('never reveals the expectations of hidden tests', () => {
    const result = evaluateTest(
      { name: 'oculto', stdout: 'secreto', hidden: true },
      output('otro'),
    );

    expect(result).toEqual({ name: 'oculto', passed: false, hidden: true });
  });
});

describe('runExercise', () => {
  it('runs once without tests and reports the output', async () => {
    const runner = fakeRunner('pyodide', () => ok(output('hola\n')));
    const result = await runExercise(runner, {
      files: [{ name: 'main.py', content: 'print("hola")' }],
    });

    expect(result).toEqual({ ok: true, value: { ...output('hola\n'), tests: [], passed: true } });
    expect(runner.calls).toHaveLength(1);
  });

  it('runs every test with its stdin and aggregates the verdict', async () => {
    const runner = fakeRunner('pyodide');
    const result = await runExercise(runner, {
      files: [{ name: 'main.py', content: '' }],
      tests: [
        { name: 'eco a', stdin: 'a', stdout: 'a', hidden: false },
        { name: 'eco b', stdin: 'b', stdout: 'x', hidden: false },
      ],
    });

    expect(runner.calls.map((call) => call.stdin)).toEqual(['a', 'b']);
    expect(result.ok && result.value.tests.map((test) => test.passed)).toEqual([true, false]);
    expect(result.ok && result.value.passed).toBe(false);
  });

  it('runs tests without stdin only once', async () => {
    const runner = fakeRunner('pyodide', () => ok(output('6\n')));
    await runExercise(runner, {
      files: [{ name: 'main.py', content: '' }],
      tests: [
        { name: 'uno', contains: '6', hidden: false },
        { name: 'dos', stdout: '6', hidden: false },
      ],
    });

    expect(runner.calls).toHaveLength(1);
  });

  it('stops at the first execution error', async () => {
    const runner = fakeRunner('pyodide', () => err({ kind: 'timeout', limitMs: 10 }));
    const result = await runExercise(runner, {
      files: [{ name: 'main.py', content: '' }],
      tests: [{ name: 'uno', stdin: '1', stdout: '1', hidden: false }],
    });

    expect(result).toEqual({ ok: false, error: { kind: 'timeout', limitMs: 10 } });
  });
});
