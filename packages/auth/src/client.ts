/**
 * Browser auth client with the admin plugin. Import from client components
 * only (`@tuxtorials/auth/client`).
 *
 * @packageDocumentation
 */
import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { ac, roles } from './access.ts';

/** The auth client; same origin as the app. */
export const authClient = createAuthClient({
  plugins: [adminClient({ ac, roles })],
});
