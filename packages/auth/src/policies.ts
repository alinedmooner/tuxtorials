/**
 * Role policies (Policy pattern): pure functions the server calls before any
 * privileged read or write. The proxy may redirect early, but these checks
 * are the authority.
 *
 * @packageDocumentation
 */

/** The user fields the policies read. */
export interface PolicyUser {
  /** Role name. */
  role?: string | null | undefined;
  /** Whether the account is banned. */
  banned?: boolean | null | undefined;
}

/**
 * Whether the user may act at all.
 *
 * @param user - Current user, if any.
 * @returns False for anonymous or banned users.
 */
export function isActive(user: PolicyUser | null | undefined): user is PolicyUser {
  return Boolean(user) && !user?.banned;
}

/**
 * Whether the user has one of the roles.
 *
 * @param user - Current user, if any.
 * @param allowed - Accepted roles.
 * @returns True for an active user with one of the roles.
 */
export function hasRole(user: PolicyUser | null | undefined, allowed: readonly string[]): boolean {
  return isActive(user) && allowed.includes(user.role ?? '');
}

/**
 * Whether the user can open the instructor/admin panel.
 *
 * @param user - Current user.
 * @returns True for instructors and admins.
 */
export function canViewAdminPanel(user: PolicyUser | null | undefined): boolean {
  return hasRole(user, ['instructor', 'admin']);
}

/**
 * Whether the user can create, edit and publish courses.
 *
 * @param user - Current user.
 * @returns True for instructors and admins.
 */
export function canManageCourses(user: PolicyUser | null | undefined): boolean {
  return hasRole(user, ['instructor', 'admin']);
}

/**
 * Whether the user can change roles, ban users or revoke sessions.
 *
 * @param user - Current user.
 * @returns True for admins.
 */
export function canManageUsers(user: PolicyUser | null | undefined): boolean {
  return hasRole(user, ['admin']);
}
