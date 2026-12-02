/**
 * Execution endpoint logic (`POST /api/run`), kept free of Next so it can be
 * tested with injected dependencies. Order of checks: session → body →
 * runtime → rate limit → run.
 *
 * @packageDocumentation
 */
import { isActive } from '@tuxtorials/auth/policies';
import { RUNTIMES } from '@tuxtorials/content';
import { withRateLimit, type RateLimiter, type RunnerRegistry } from '@tuxtorials/runner';
import * as z from 'zod';

/** Largest accepted source, in characters. */
const MAX_SOURCE = 200_000;

/** Request body. */
const bodySchema = z.object({
  runtime: z.enum(RUNTIMES),
  files: z
    .array(z.object({ name: z.string().min(1).max(64), content: z.string().max(MAX_SOURCE) }))
    .min(1)
    .max(5),
  stdin: z.string().max(10_000).optional(),
  timeoutMs: z.number().int().positive().max(60_000).optional(),
});

/** Dependencies of {@link handleRun}. */
export interface RunDependencies {
  /** Reads the session of the request. */
  getSession: () => Promise<{ user: { id: string; banned?: boolean | null | undefined } } | null>;
  /** Server-side runners. */
  registry: RunnerRegistry;
  /** Per-learner budget. */
  limiter: RateLimiter;
}

/**
 * Handles an execution request.
 *
 * @param request - Incoming request.
 * @param dependencies - Session, runners and limiter.
 * @returns A JSON response with the run result.
 */
export async function handleRun(
  request: Request,
  { getSession, registry, limiter }: RunDependencies,
): Promise<Response> {
  const session = await getSession();
  if (!session || !isActive(session.user))
    return Response.json({ error: 'unauthorized' }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid-input' }, { status: 400 });

  const runner = registry.resolve(parsed.data.runtime);
  if (!runner.ok) return Response.json({ error: 'unavailable' }, { status: 503 });

  const { runtime: _runtime, ...execution } = parsed.data;
  const result = await withRateLimit(runner.value, limiter, session.user.id).execute({
    ...execution,
    signal: request.signal,
  });
  if (!result.ok && result.error.kind === 'rate-limited') {
    return Response.json(result, {
      status: 429,
      headers: { 'retry-after': String(Math.ceil(result.error.retryAfterMs / 1000)) },
    });
  }
  return Response.json(result);
}
