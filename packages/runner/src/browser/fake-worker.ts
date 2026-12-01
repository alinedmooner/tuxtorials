/**
 * Test double for browser workers: runs a worker script inside a Node `vm`
 * context, wiring `self.postMessage` / `onmessage` like a real worker.
 *
 * @packageDocumentation
 */
import { createContext, runInContext } from 'node:vm';

import type { WorkerLike } from './worker.ts';

/** A fake worker plus its observable state. */
export interface FakeWorker extends WorkerLike {
  /** Whether `terminate` was called. */
  terminated: boolean;
  /** Messages the page posted to the worker. */
  received: unknown[];
}

/**
 * Creates a worker that evaluates `source` in an isolated context.
 *
 * @param source - Worker script.
 * @param globals - Extra globals for the context (e.g. a fake `loadPyodide`).
 * @returns The fake worker.
 */
export function vmWorker(source: string, globals: Record<string, unknown> = {}): FakeWorker {
  const worker: FakeWorker = {
    onmessage: null,
    onerror: null,
    terminated: false,
    received: [],
    postMessage(message) {
      worker.received.push(message);
      queueMicrotask(() => {
        const handler = context['onmessage'] as ((event: { data: unknown }) => void) | undefined;
        handler?.({ data: message });
      });
    },
    terminate() {
      worker.terminated = true;
    },
  };
  const self: Record<string, unknown> = {
    postMessage: (data: unknown) => {
      if (!worker.terminated) queueMicrotask(() => worker.onmessage?.({ data } as MessageEvent));
    },
  };
  const context = createContext({
    ...globals,
    self,
    console: undefined,
    setTimeout,
    queueMicrotask,
    Promise,
  });
  self['self'] = self;
  Object.defineProperty(context, 'onmessage', {
    get: () => self['onmessage'],
    set: (value) => {
      self['onmessage'] = value;
    },
  });
  // The script runs asynchronously, like a real worker spawning.
  queueMicrotask(() => runInContext(source, context));
  return worker;
}
