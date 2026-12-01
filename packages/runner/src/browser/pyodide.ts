/**
 * Pyodide runner: Python (CPython compiled to WebAssembly) in a module
 * worker. Pyodide takes seconds to boot, so one worker stays warm between
 * runs; a cancelled or timed-out run terminates it and the next run starts a
 * fresh one. Each run gets fresh globals, so runs do not leak variables.
 *
 * Pyodide is self-hosted (see the web app's `copy-pyodide` script) so the CSP
 * stays limited to our own origin.
 *
 * @packageDocumentation
 */
// Each worker serves one run at a time, so its handlers are replaced (not
// added) on every run: `on*` assignment is the intended semantics here.
/* oxlint-disable unicorn/prefer-add-event-listener */
import type { Runtime } from '@tuxtorials/content';
import { err, ok, type Result } from '@tuxtorials/result';

import type { ExecuteRequest, ExecutionOutput, Runner, RunError } from '../types.ts';
import {
  blobWorkerFactory,
  now,
  type WorkerFactory,
  type WorkerLike,
  type WorkerMessage,
} from './worker.ts';

/**
 * Builds the worker script.
 *
 * @param indexURL - Absolute URL of the self-hosted Pyodide folder, ending in `/`.
 * @returns Module worker source.
 */
export function pyodideWorkerSource(indexURL: string): string {
  const base = JSON.stringify(indexURL);
  // The handler is registered synchronously: a message posted while Pyodide
  // is still downloading must not be lost, so the handler awaits `ready`.
  return `const ready = import(${JSON.stringify(`${indexURL}pyodide.mjs`)}).then((pyodide) =>
  pyodide.loadPyodide({ indexURL: ${base} }),
);
self.onmessage = async (event) => {
  const { id, code, stdin } = event.data;
  const send = (type, text) => self.postMessage({ id, type, text });
  const py = await ready;
  const lines = (stdin || '').split('\\n');
  if (lines[lines.length - 1] === '') lines.pop();
  let next = 0;
  py.setStdin({ stdin: () => (next < lines.length ? lines[next++] : undefined) });
  py.setStdout({ batched: (text) => send('stdout', text + '\\n') });
  py.setStderr({ batched: (text) => send('stderr', text + '\\n') });
  const globals = py.toPy ? py.toPy({ __name__: '__main__' }) : undefined;
  try {
    await py.runPythonAsync(code, globals ? { globals } : undefined);
    self.postMessage({ id, type: 'exit', code: 0 });
  } catch (error) {
    send('stderr', String((error && error.message) || error) + '\\n');
    self.postMessage({ id, type: 'exit', code: 1 });
  } finally {
    if (globals && globals.destroy) globals.destroy();
  }
};
`;
}

/** Runs Python lessons inside the learner's browser. */
export class PyodideRunner implements Runner {
  readonly runtime: Runtime = 'pyodide';
  readonly #indexURL: string;
  readonly #createWorker: WorkerFactory;
  #worker: WorkerLike | undefined;
  #nextId = 0;

  /**
   * Creates the runner. The worker starts on the first run.
   *
   * @param indexURL - Absolute URL of the self-hosted Pyodide folder, ending in `/`.
   * @param createWorker - Worker factory; real Blob workers by default.
   */
  constructor(indexURL: string, createWorker: WorkerFactory = blobWorkerFactory) {
    this.#indexURL = indexURL;
    this.#createWorker = createWorker;
  }

  /**
   * Returns the warm worker, starting it if needed.
   *
   * @returns The worker.
   */
  #workerInstance(): WorkerLike {
    this.#worker ??= this.#createWorker(pyodideWorkerSource(this.#indexURL), 'module');
    return this.#worker;
  }

  /** Terminates the worker; the next run starts a fresh interpreter. */
  #reset(): void {
    this.#worker?.terminate();
    this.#worker = undefined;
  }

  /**
   * Runs the entry file.
   *
   * @param request - Files, stdin and cancellation signal.
   * @returns The captured output.
   */
  async execute(request: ExecuteRequest): Promise<Result<ExecutionOutput, RunError>> {
    const started = now();
    const worker = this.#workerInstance();
    const id = ++this.#nextId;
    let stdout = '';
    let stderr = '';

    return new Promise((resolve) => {
      /**
       * Settles the run.
       *
       * @param result - Final result.
       */
      const finish = (result: Result<ExecutionOutput, RunError>) => {
        request.signal?.removeEventListener('abort', onAbort);
        resolve(result);
      };
      /** Cancels the run by discarding the interpreter. */
      const onAbort = () => {
        this.#reset();
        finish(err({ kind: 'cancelled' }));
      };

      if (request.signal?.aborted) return onAbort();
      request.signal?.addEventListener('abort', onAbort, { once: true });

      worker.onmessage = (event) => {
        const message = event.data as WorkerMessage;
        if (message.id !== id) return;
        if (message.type === 'exit') {
          finish(ok({ stdout, stderr, exitCode: message.code, durationMs: now() - started }));
        } else if (message.type === 'stdout') stdout += message.text;
        else stderr += message.text;
      };
      worker.onerror = (event) => {
        event.preventDefault?.();
        this.#reset();
        finish(err({ kind: 'internal', message: event.message || 'Python could not start.' }));
      };
      // Worker.postMessage has no targetOrigin; the rule targets window.postMessage.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      worker.postMessage({ id, code: request.files[0]?.content ?? '', stdin: request.stdin ?? '' });
    });
  }
}
