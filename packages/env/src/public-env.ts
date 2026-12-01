/**
 * Browser-safe environment: only `NEXT_PUBLIC_*` variables, no secrets.
 *
 * Kept apart from the server environment so client components and static
 * routes (sitemap, robots) can read it without requiring database or auth
 * secrets. Next inlines `process.env.NEXT_PUBLIC_*` at build time, so each
 * variable is read by its literal name.
 *
 * @packageDocumentation
 */
import * as z from 'zod';

/** Public variables. */
const schema = z.object({
  /** Canonical origin of the app, without a trailing slash. */
  NEXT_PUBLIC_APP_URL: z
    .url()
    .default('http://localhost:3000')
    .transform((url) => url.replace(/\/+$/, '')),
});

/** Validated public variables. */
export type PublicEnv = z.infer<typeof schema>;

/**
 * Validates the public variables.
 *
 * @param runtimeEnv - Raw variables.
 * @returns The validated variables.
 * @throws Error naming the invalid variable.
 */
export function createPublicEnv(runtimeEnv: Record<string, string | undefined>): PublicEnv {
  const parsed = schema.safeParse({
    NEXT_PUBLIC_APP_URL: runtimeEnv['NEXT_PUBLIC_APP_URL'] || undefined,
  });
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid public environment variables · ${details}`);
  }
  return parsed.data;
}

/** Public variables of this build. */
export const publicEnv = createPublicEnv({
  NEXT_PUBLIC_APP_URL: process.env['NEXT_PUBLIC_APP_URL'],
});
