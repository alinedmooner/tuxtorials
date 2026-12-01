/**
 * Next.js configuration of the web app.
 *
 * @packageDocumentation
 */
import type { NextConfig } from 'next';

import { buildSecurityHeaders } from './lib/security-headers';

/** Internal workspace packages that ship TypeScript source. */
const INTERNAL_PACKAGES = ['@tuxtorials/ui', '@tuxtorials/env'];

const nextConfig: NextConfig = {
  // Static shells with dynamic holes; lessons prerender, user data streams in.
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  transpilePackages: INTERNAL_PACKAGES,
  poweredByHeader: false,
  /**
   * Attaches the security headers to every route.
   *
   * @returns Header rules.
   */
  async headers() {
    return [
      {
        source: '/:path*',
        headers: buildSecurityHeaders({ isDev: process.env.NODE_ENV === 'development' }),
      },
    ];
  },
};

export default nextConfig;
