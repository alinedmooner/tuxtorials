/**
 * HTTP security headers for every response of the web app.
 *
 * The Content Security Policy is static on purpose. A nonce-based policy
 * needs a fresh nonce per request, which forces every page to render
 * dynamically and would defeat the prerendered lesson pages (Cache
 * Components). Inline scripts are therefore allowed (`'unsafe-inline'`): Next
 * streams the RSC payload in inline scripts. Everything else stays locked to
 * our own origin, and framing is denied.
 *
 * @packageDocumentation
 */

/** A response header as `next.config.ts` expects it. */
export interface Header {
  /** Header name. */
  key: string;
  /** Header value. */
  value: string;
}

/** Options for {@link buildSecurityHeaders}. */
export interface SecurityHeaderOptions {
  /** Development mode: React needs `eval` for its debugging features. */
  isDev: boolean;
}

/**
 * Builds the Content Security Policy.
 *
 * `'wasm-unsafe-eval'` lets the browser compile WebAssembly (Pyodide and the
 * TypeScript runner); it does not allow JavaScript `eval`.
 *
 * @param options - See {@link SecurityHeaderOptions}.
 * @returns The policy as a single header value.
 */
export function buildContentSecurityPolicy({ isDev }: SecurityHeaderOptions): string {
  const directives: [string, ...string[]][] = [
    ['default-src', "'self'"],
    [
      'script-src',
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    ['style-src', "'self'", "'unsafe-inline'"],
    ['img-src', "'self'", 'blob:', 'data:'],
    ['font-src', "'self'"],
    ['connect-src', "'self'"],
    ['worker-src', "'self'", 'blob:'],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
    ['frame-ancestors', "'none'"],
  ];
  if (!isDev) directives.push(['upgrade-insecure-requests']);
  return directives.map((parts) => parts.join(' ')).join('; ');
}

/**
 * Builds the full list of security headers.
 *
 * @param options - See {@link SecurityHeaderOptions}.
 * @returns Headers to attach to every route.
 */
export function buildSecurityHeaders(options: SecurityHeaderOptions): Header[] {
  return [
    { key: 'Content-Security-Policy', value: buildContentSecurityPolicy(options) },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    },
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ];
}
