/**
 * Specification of the role policies.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import {
  canManageCourses,
  canManageUsers,
  canViewAdminPanel,
  hasRole,
  isActive,
} from './policies.ts';

/**
 * Builds a user with a role.
 *
 * @param role - Role.
 * @param banned - Whether the user is banned.
 * @returns The user fields the policies read.
 */
const as = (role: string, banned = false) => ({ role, banned });

describe('policies', () => {
  it('matches roles', () => {
    expect(hasRole(as('instructor'), ['instructor', 'admin'])).toBe(true);
    expect(hasRole(as('student'), ['admin'])).toBe(false);
    expect(hasRole(null, ['student'])).toBe(false);
  });

  it('lets instructors and admins into the panel and course management', () => {
    expect(canViewAdminPanel(as('student'))).toBe(false);
    expect(canViewAdminPanel(as('instructor'))).toBe(true);
    expect(canManageCourses(as('admin'))).toBe(true);
  });

  it('keeps user management for admins', () => {
    expect(canManageUsers(as('instructor'))).toBe(false);
    expect(canManageUsers(as('admin'))).toBe(true);
  });

  it('denies everything to banned users', () => {
    expect(isActive(as('admin', true))).toBe(false);
    expect(canManageUsers(as('admin', true))).toBe(false);
  });
});
