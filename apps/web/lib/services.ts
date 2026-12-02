/**
 * External service adapters chosen from the environment (Ports & Adapters):
 * real providers when their keys are set, local stand-ins otherwise.
 *
 * @packageDocumentation
 */
import 'server-only';

import { NoopAnalytics, PostHogAnalytics, type Analytics } from '@tuxtorials/analytics';
import { PostgresRateLimiter } from '@tuxtorials/db';
import { ConsoleEmailSender, ResendEmailSender, type EmailSender } from '@tuxtorials/email';
import { env } from '@tuxtorials/env';

import { getDatabase } from '@/lib/db';

/** Lazily created adapters. */
let adapters:
  | { email: EmailSender; analytics: Analytics; runLimiter: PostgresRateLimiter }
  | undefined;

/**
 * Returns the adapters, creating them on first use.
 *
 * @returns Email sender, analytics and the execution rate limiter.
 */
export function services() {
  adapters ??= {
    email: env.RESEND_API_KEY
      ? new ResendEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM)
      : new ConsoleEmailSender(),
    analytics: env.POSTHOG_KEY
      ? new PostHogAnalytics(env.POSTHOG_KEY, env.POSTHOG_HOST)
      : new NoopAnalytics(),
    // Ten sandbox runs per minute per learner and runtime, shared by every instance.
    runLimiter: new PostgresRateLimiter(getDatabase().db, { limit: 10, windowMs: 60_000 }),
  };
  return adapters;
}
