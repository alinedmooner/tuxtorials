/**
 * The app's `createAction`, bound to the real session.
 *
 * @packageDocumentation
 */
import 'server-only';

import { getSession } from '@/lib/auth/server';

import { createActionFactory } from './create-action';

/** Builds Server Actions with validation, session and role checks. */
export const createAction = createActionFactory({ getSession });
