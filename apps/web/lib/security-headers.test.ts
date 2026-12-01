/**
 * Specification of the HTTP security headers.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { buildSecurityHeaders } from './security-headers';

/**
 * Finds a header value by name.
 *
 * @param headers - Header list.
 * @param key - Header name.
 * @returns The value, or undefined.
 */
function get(headers: { key: string; value: string }[], key: string) {
  return headers.find((header) => header.key === key)?.value;
}

/**
 * Splits a CSP into a directive map.
 *
 * @param csp - Policy string.
 * @returns Directive name to its source list.
 */
function directives(csp: string | undefined) {
  return new Map(
    (csp ?? '')
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .filter((tokens) => tokens[0])
      .map(([name, ...sources]) => [name!, sources]),
  );
}

describe('buildSecurityHeaders', () => {
  it('sends a restrictive content security policy', () => {
    const csp = directives(get(buildSecurityHeaders({ isDev: false }), 'Content-Security-Policy'));

    expect(csp.get('default-src')).toEqual(["'self'"]);
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('frame-ancestors')).toEqual(["'none'"]);
    expect(csp.get('base-uri')).toEqual(["'self'"]);
    expect(csp.get('form-action')).toEqual(["'self'"]);
    expect(csp.get('script-src')).not.toContain("'unsafe-eval'");
    expect(csp.has('upgrade-insecure-requests')).toBe(true);
  });

  it('allows eval only in development, where React needs it for debugging', () => {
    const csp = directives(get(buildSecurityHeaders({ isDev: true }), 'Content-Security-Policy'));

    expect(csp.get('script-src')).toContain("'unsafe-eval'");
    expect(csp.has('upgrade-insecure-requests')).toBe(false);
  });

  it('sets the hardening headers', () => {
    const headers = buildSecurityHeaders({ isDev: false });

    expect(get(headers, 'X-Content-Type-Options')).toBe('nosniff');
    expect(get(headers, 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(get(headers, 'X-Frame-Options')).toBe('DENY');
    expect(get(headers, 'Permissions-Policy')).toContain('camera=()');
    expect(get(headers, 'Strict-Transport-Security')).toContain('max-age=');
  });
});
