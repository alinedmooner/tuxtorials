/**
 * Registry of runners by runtime (Strategy + Registry): the single place that
 * decides which adapter executes each runtime.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import { err, ok, type Result } from '@tuxtorials/result';

import type { RunError, Runner } from './types.ts';

/** Maps runtimes to the runner that serves them. */
export class RunnerRegistry {
  readonly #runners = new Map<Runtime, Runner>();

  /**
   * Registers a runner for its runtime.
   *
   * @param runner - The runner.
   * @returns The registry, for chaining.
   * @throws Error when the runtime already has a runner.
   */
  register(runner: Runner): this {
    if (this.#runners.has(runner.runtime)) {
      throw new Error(`A runner for ${runner.runtime} is already registered.`);
    }
    this.#runners.set(runner.runtime, runner);
    return this;
  }

  /**
   * Finds the runner of a runtime.
   *
   * @param runtime - Lesson runtime.
   * @returns The runner, or an `unavailable` error.
   */
  resolve(runtime: Runtime): Result<Runner, RunError> {
    const runner = this.#runners.get(runtime);
    return runner ? ok(runner) : err({ kind: 'unavailable', message: `No runner for ${runtime}.` });
  }

  /**
   * Lists the runtimes with a runner, in registration order.
   *
   * @returns Runtimes.
   */
  runtimes(): Runtime[] {
    return [...this.#runners.keys()];
  }
}
