/**
 * In-browser TypeScript runner: strips the types with Sucrase and runs the
 * JavaScript in a fresh worker per execution, capturing the console.
 *
 * Sucrase only removes types; it does not type-check. Type errors are a
 * teaching topic of the lessons, not something the runner enforces.
 *
 * @packageDocumentation
 */
// Each worker serves one run at a time, so its handlers are replaced (not
// added) on every run: `on*` assignment is the intended semantics here.
/* oxlint-disable unicorn/prefer-add-event-listener */
import type { Runtime } from '@tuxtorials/content';
import { err, ok, type Result } from '@tuxtorials/result';
import { transform } from 'sucrase';

import type { ExecuteRequest, ExecutionOutput, Runner, RunError } from '../types.ts';
import { blobWorkerFactory, now, type WorkerFactory, type WorkerMessage } from './worker.ts';

/**
 * Removes TypeScript syntax.
 *
 * @param source - TypeScript code.
 * @returns JavaScript, or the syntax error message (with line and column).
 */
export function transpileTypeScript(source: string): Result<string, string> {
  try {
    return ok(transform(source, { transforms: ['typescript'], disableESTransforms: true }).code);
  } catch (error) {
    return err(error instanceof Error ? error.message : String(error));
  }
}

/**
 * Builds the worker script: a console that posts to the page, the learner's
 * code inside an async function (so top-level `await` works), and an exit
 * message with the status.
 *
 * @param javascript - Transpiled learner code.
 * @returns Worker source.
 */
export function typeScriptWorkerSource(javascript: string): string {
  return `(async () => {
  const send = (type, text) => self.postMessage({ type, text });
  const show = (value) => {
    if (typeof value === 'string') return value;
    try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
  };
  const line = (args) => args.map(show).join(' ') + '\\n';
  const console = {
    log: (...args) => send('stdout', line(args)),
    info: (...args) => send('stdout', line(args)),
    debug: (...args) => send('stdout', line(args)),
    warn: (...args) => send('stderr', line(args)),
    error: (...args) => send('stderr', line(args)),
  };
  try {
${javascript}
    self.postMessage({ type: 'exit', code: 0 });
  } catch (error) {
    const text = error && error.name ? error.name + ': ' + error.message : String(error);
    send('stderr', text + '\\n');
    self.postMessage({ type: 'exit', code: 1 });
  }
})();
`;
}

/** Runs TypeScript lessons inside the learner's browser. */
export class BrowserTypeScriptRunner implements Runner {
  readonly runtime: Runtime = 'browser-ts';
  readonly #createWorker: WorkerFactory;

  /**
   * Creates the runner.
   *
   * @param createWorker - Worker factory; real Blob workers by default.
   */
  constructor(createWorker: WorkerFactory = blobWorkerFactory) {
    this.#createWorker = createWorker;
  }

  /**
   * Transpiles and runs the entry file.
   *
   * @param request - Files and cancellation signal (stdin is not supported).
   * @returns The captured output.
   */
  async execute(request: ExecuteRequest): Promise<Result<ExecutionOutput, RunError>> {
    const started = now();
    const javascript = transpileTypeScript(request.files[0]?.content ?? '');
    if (!javascript.ok) {
      return ok({
        stdout: '',
        stderr: `SyntaxError: ${javascript.error}\n`,
        exitCode: 1,
        durationMs: now() - started,
      });
    }

    const worker = this.#createWorker(typeScriptWorkerSource(javascript.value), 'classic');
    let stdout = '';
    let stderr = '';

    return new Promise((resolve) => {
      /**
       * Stops the worker and settles the run.
       *
       * @param result - Final result.
       */
      const finish = (result: Result<ExecutionOutput, RunError>) => {
        worker.terminate();
        request.signal?.removeEventListener('abort', onAbort);
        resolve(result);
      };
      /** Cancels the run. */
      const onAbort = () => finish(err({ kind: 'cancelled' }));

      if (request.signal?.aborted) return onAbort();
      request.signal?.addEventListener('abort', onAbort, { once: true });

      worker.onmessage = (event) => {
        const message = event.data as WorkerMessage;
        if (message.type === 'exit') {
          finish(ok({ stdout, stderr, exitCode: message.code, durationMs: now() - started }));
        } else if (message.type === 'stdout') stdout += message.text;
        else stderr += message.text;
      };
      worker.onerror = (event) => {
        event.preventDefault?.();
        finish(
          ok({
            stdout,
            stderr: `${stderr}${event.message}\n`,
            exitCode: 1,
            durationMs: now() - started,
          }),
        );
      };
    });
  }
}
