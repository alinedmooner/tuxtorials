/**
 * Worker plumbing shared by the in-browser runners.
 *
 * Learner code never runs on the page's main thread. Each runner builds a
 * worker script as text and starts it from a Blob URL: the page CSP allows
 * `worker-src blob:` while `script-src` keeps `eval` forbidden, and a stuck
 * program is stopped by terminating its worker.
 *
 * @packageDocumentation
 */

/** The subset of `Worker` the runners use (lets tests inject a fake). */
export interface WorkerLike {
  /** Sends a message to the worker. */
  postMessage(message: unknown): void;
  /** Stops the worker immediately. */
  terminate(): void;
  /** Receives messages from the worker. */
  onmessage: ((event: MessageEvent) => void) | null;
  /** Receives uncaught worker errors. */
  onerror: ((event: ErrorEvent) => void) | null;
}

/** Starts a worker from its script source. */
export type WorkerFactory = (source: string, type: 'classic' | 'module') => WorkerLike;

/** A message from a runner worker to the page. */
export type WorkerMessage =
  | { id?: number; type: 'stdout' | 'stderr'; text: string }
  | { id?: number; type: 'exit'; code: number };

/**
 * Starts a real browser worker from a Blob URL.
 *
 * @param source - Worker script.
 * @param type - Classic or module worker.
 * @returns The worker.
 */
export const blobWorkerFactory: WorkerFactory = (source, type) => {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  const worker = new Worker(url, { type, name: 'tuxtorials-runner' });
  URL.revokeObjectURL(url);
  return worker;
};

/** Milliseconds since an arbitrary origin, for durations. */
export const now = (): number => globalThis.performance?.now() ?? Date.now();
