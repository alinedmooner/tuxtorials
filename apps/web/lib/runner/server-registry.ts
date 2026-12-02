/**
 * Server-side runners: the Docker sandbox for Java, Rust, Go and Linux,
 * enabled with `SANDBOX_ENABLED=true`. Each run gets a hard limit and
 * repeated programs are served from a cache.
 *
 * @packageDocumentation
 */
import 'server-only';

import { env } from '@tuxtorials/env';
import {
  MemoryCache,
  MemoryRateLimiter,
  RunnerRegistry,
  withCache,
  withTimeout,
} from '@tuxtorials/runner';
import { createSandboxRunners, DockerCliEngine } from '@tuxtorials/runner/docker';

/** Hard limit of a sandbox run, compilation included. */
const SANDBOX_LIMIT_MS = 30_000;

/** Lazily created registry. */
let registry: RunnerRegistry | undefined;

/**
 * Returns the server registry (empty when the sandbox is disabled).
 *
 * @returns The registry.
 */
export function serverRegistry(): RunnerRegistry {
  if (registry) return registry;
  registry = new RunnerRegistry();
  if (env.SANDBOX_ENABLED) {
    const cache = new MemoryCache(1000);
    for (const runner of createSandboxRunners(new DockerCliEngine())) {
      registry.register(withCache(withTimeout(runner, SANDBOX_LIMIT_MS), cache));
    }
  }
  return registry;
}

/** Ten runs per minute per learner and runtime. */
export const runLimiter = new MemoryRateLimiter({ limit: 10, windowMs: 60_000 });
