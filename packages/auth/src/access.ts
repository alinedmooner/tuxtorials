/**
 * Access control of the admin plugin: what each role may do.
 *
 * - `student`: no administrative permission.
 * - `instructor`: manage courses and read submissions.
 * - `admin`: everything, including users and sessions.
 *
 * @packageDocumentation
 */
import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

/** Resources and actions of the platform. */
export const statement = {
  ...defaultStatements,
  course: ['create', 'update', 'publish'],
  submission: ['read'],
} as const;

/** Access controller. */
export const ac = createAccessControl(statement);

/** Roles and their permissions. */
export const roles = {
  student: ac.newRole({}),
  instructor: ac.newRole({ course: ['create', 'update', 'publish'], submission: ['read'] }),
  admin: ac.newRole({
    ...adminAc.statements,
    course: ['create', 'update', 'publish'],
    submission: ['read'],
  }),
};
