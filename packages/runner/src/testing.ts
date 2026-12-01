/**
 * Test doubles for runners, shared by this package's tests and by the apps.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import { ok, type Result } from '@tuxtorials/result';

import type { ExecuteRequest, ExecutionOutput, RunError, Runner } from './types.ts';

/**
 * A runner that answers from a function, recording every request.
 *
 * @param runtime - Runtime it claims to serve.
 * @param respond - Produces the outcome of each request.
 * @returns The fake runner and the list of requests it received.
 */
export function fakeRunner(
  runtime: Runtime,
  respond: (
    request: ExecuteRequest,
  ) => Result<ExecutionOutput, RunError> | Promise<Result<ExecutionOutput, RunError>> = (request) =>
    ok({ stdout: request.stdin ?? '', stderr: '', exitCode: 0, durationMs: 1 }),
): Runner & { calls: ExecuteRequest[] } {
  const calls: ExecuteRequest[] = [];
  return {
    runtime,
    calls,
    execute: async (request) => {
      calls.push(request);
      return respond(request);
    },
  };
}
