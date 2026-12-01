/**
 * Better Auth endpoints (`/api/auth/*`): sign-up, sign-in, OAuth callbacks,
 * sessions and the admin plugin.
 *
 * @packageDocumentation
 */
import { toNextJsHandler } from '@tuxtorials/auth';

import { getAuth } from '@/lib/auth/server';

/**
 * Handles a GET request.
 *
 * @param request - Incoming request.
 * @returns The auth response.
 */
export function GET(request: Request) {
  return toNextJsHandler(getAuth()).GET(request);
}

/**
 * Handles a POST request.
 *
 * @param request - Incoming request.
 * @returns The auth response.
 */
export function POST(request: Request) {
  return toNextJsHandler(getAuth()).POST(request);
}
