/**
 * The execution contract every runtime implements.
 *
 * Lessons only declare a `runtime`; which adapter executes it (a browser
 * worker, a local container, a cloud sandbox) is decided by the registry.
 * Swapping providers never touches lesson content.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import type { Result } from '@tuxtorials/result';

/** A source file of the program. */
export interface SourceFile {
  /** File name, e.g. `main.py` or `Main.java`. */
  name: string;
  /** File content. */
  content: string;
}

/** One execution of a program. */
export interface ExecuteRequest {
  /** Program files; the first one is the entry point. */
  files: SourceFile[];
  /** Standard input. */
  stdin?: string | undefined;
  /** Upper bound in milliseconds requested by the caller. */
  timeoutMs?: number | undefined;
  /** Cancels the execution (timeouts, a new run replacing this one). */
  signal?: AbortSignal | undefined;
}

/** What a finished program produced. */
export interface ExecutionOutput {
  /** Standard output. */
  stdout: string;
  /** Standard error, including compiler diagnostics. */
  stderr: string;
  /** Process exit code; 0 is success. */
  exitCode: number;
  /** Wall-clock time of the run. */
  durationMs: number;
}

/** Expected failures of an execution. */
export type RunError =
  | { kind: 'timeout'; limitMs: number }
  | { kind: 'unavailable'; message: string }
  | { kind: 'rate-limited'; retryAfterMs: number }
  | { kind: 'unauthorized' }
  | { kind: 'cancelled' }
  | { kind: 'internal'; message: string };

/** Strategy: executes programs of one runtime. */
export interface Runner {
  /** Runtime this runner serves. */
  readonly runtime: Runtime;
  /**
   * Runs a program once.
   *
   * @param request - Files, stdin and limits.
   * @returns The output, or why there is none. A program that fails (non-zero exit, compile error) is still an output.
   */
  execute(request: ExecuteRequest): Promise<Result<ExecutionOutput, RunError>>;
}

/** Verdict of one exercise test. */
export interface TestResult {
  /** Test name shown to the learner. */
  name: string;
  /** Whether the check passed. */
  passed: boolean;
  /** Hidden tests never expose expected or actual values. */
  hidden: boolean;
  /** Expected output, for visible failures. */
  expected?: string;
  /** Actual output, for visible failures. */
  actual?: string;
}

/** The outcome of running an exercise. */
export interface ExerciseResult extends ExecutionOutput {
  /** One verdict per test, in order. */
  tests: TestResult[];
  /** Every test passed (true when there are none and the program exited cleanly). */
  passed: boolean;
}
