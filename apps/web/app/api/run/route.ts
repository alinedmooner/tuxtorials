/**
 * `POST /api/run`: runs Java, Rust, Go and Linux exercises in the sandbox
 * for signed-in learners, with a per-learner rate limit. Learner code never
 * runs inside the Next.js process.
 *
 * @packageDocumentation
 */
import { getSession } from '@/lib/auth/server';
import { handleRun } from '@/lib/runner/handle-run';
import { serverRegistry } from '@/lib/runner/server-registry';
import { services } from '@/lib/services';

/**
 * Handles an execution request.
 *
 * @param request - Incoming request.
 * @returns The run result.
 */
export function POST(request: Request) {
  return handleRun(request, {
    getSession,
    registry: serverRegistry(),
    limiter: services().runLimiter,
  });
}
