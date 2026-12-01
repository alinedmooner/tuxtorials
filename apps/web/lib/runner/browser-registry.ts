'use client';
/**
 * The runners available in the learner's browser, with their time limits.
 * Built lazily on first use: Pyodide only boots when a Python exercise runs.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import type { Result } from '@tuxtorials/result';
import { RunnerRegistry, withTimeout, type Runner, type RunError } from '@tuxtorials/runner';
import { BrowserTypeScriptRunner, PyodideRunner } from '@tuxtorials/runner/browser';

/** Hard limit of a TypeScript run. */
const TYPESCRIPT_LIMIT_MS = 10_000;
/** Hard limit of a Python run, including the first Pyodide boot. */
const PYTHON_LIMIT_MS = 30_000;

/** Lazily created registry. */
let registry: RunnerRegistry | undefined;

/**
 * Returns the browser registry, creating it on first use.
 *
 * @returns The registry.
 */
function browserRegistry(): RunnerRegistry {
  registry ??= new RunnerRegistry()
    .register(withTimeout(new BrowserTypeScriptRunner(), TYPESCRIPT_LIMIT_MS))
    .register(
      withTimeout(
        new PyodideRunner(new URL('/pyodide/', window.location.origin).href),
        PYTHON_LIMIT_MS,
      ),
    );
  return registry;
}

/**
 * Finds the runner of a runtime in the browser.
 *
 * @param runtime - Lesson runtime.
 * @returns The runner, or `unavailable` for server-side runtimes.
 */
export function resolveBrowserRunner(runtime: Runtime): Result<Runner, RunError> {
  return browserRegistry().resolve(runtime);
}
