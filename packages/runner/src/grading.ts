/**
 * Exercise grading: runs a program against the lesson's tests and decides
 * the verdict. Independent of the runtime; it only talks to a {@link Runner}.
 *
 * @packageDocumentation
 */
import type { exerciseTestSchema } from '@tuxtorials/content';
import { ok, type Result } from '@tuxtorials/result';
import type * as z from 'zod';

import type {
  ExecuteRequest,
  ExecutionOutput,
  ExerciseResult,
  Runner,
  RunError,
  TestResult,
} from './types.ts';

/** A test as declared in the lesson frontmatter. */
export type ExerciseTest = z.infer<typeof exerciseTestSchema>;

/**
 * Normalises program output for comparison: Unix line endings, no trailing
 * spaces on each line, no trailing blank lines.
 *
 * @param text - Raw output.
 * @returns Comparable text.
 */
function normalise(text: string): string {
  return text
    .replaceAll('\r\n', '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trimEnd();
}

/**
 * Checks one test against a program output.
 *
 * @param test - The test.
 * @param output - What the program produced.
 * @returns The verdict; hidden tests carry no expected or actual values.
 */
export function evaluateTest(test: ExerciseTest, output: ExecutionOutput): TestResult {
  const actual = normalise(output.stdout);
  let passed = output.exitCode === 0;
  let expected: string | undefined;
  if (passed && test.stdout !== undefined) {
    expected = normalise(test.stdout);
    passed = actual === expected;
  }
  if (passed && test.contains !== undefined) {
    expected = test.contains;
    passed = actual.includes(test.contains);
  }
  if (test.hidden) return { name: test.name, passed, hidden: true };

  const result: TestResult = { name: test.name, passed, hidden: false };
  if (!passed) {
    result.actual = output.exitCode === 0 ? actual : normalise(output.stderr) || actual;
    if (expected !== undefined) result.expected = expected;
  }
  return result;
}

/** Input of {@link runExercise}. */
export interface ExerciseRequest extends Omit<ExecuteRequest, 'stdin'> {
  /** Tests to grade; without tests the program runs once. */
  tests?: ExerciseTest[];
}

/**
 * Runs an exercise. Tests that share the same stdin reuse one execution, so a
 * typical exercise (several checks on the same output) runs only once.
 *
 * @param runner - Runner of the lesson runtime.
 * @param request - Files, limits and tests.
 * @returns The output of the first run, every verdict and the overall result.
 */
export async function runExercise(
  runner: Runner,
  request: ExerciseRequest,
): Promise<Result<ExerciseResult, RunError>> {
  const { tests = [], ...base } = request;
  const outputs = new Map<string, ExecutionOutput>();

  /**
   * Executes the program once per distinct stdin.
   *
   * @param stdin - Standard input.
   * @returns The output or the execution error.
   */
  const outputFor = async (stdin: string): Promise<Result<ExecutionOutput, RunError>> => {
    const cached = outputs.get(stdin);
    if (cached) return ok(cached);
    const result = await runner.execute({ ...base, stdin });
    if (result.ok) outputs.set(stdin, result.value);
    return result;
  };

  const first = await outputFor(tests[0]?.stdin ?? '');
  if (!first.ok) return first;

  const verdicts: TestResult[] = [];
  for (const test of tests) {
    // Sequential on purpose: remote runners are rate limited per learner and
    // most tests share one cached execution anyway.
    // oxlint-disable-next-line eslint/no-await-in-loop
    const output = await outputFor(test.stdin ?? '');
    if (!output.ok) return output;
    verdicts.push(evaluateTest(test, output.value));
  }

  return ok({
    ...first.value,
    tests: verdicts,
    passed:
      tests.length > 0 ? verdicts.every((verdict) => verdict.passed) : first.value.exitCode === 0,
  });
}
