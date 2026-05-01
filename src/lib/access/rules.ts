/**
 * Pure access rules — no DB calls, no I/O.
 *
 * Take primitives + role data and return boolean / typed result.
 * Easy to unit test (see scripts/access.test.ts).
 */

export type Role = "admin" | "member";

export interface Membership {
  projectId: string;
  role: Role;
}

export interface AccessUser {
  _id: string;
  memberships: Membership[];
}

export function getRoleInProject(user: AccessUser, projectId: string): Role | null {
  const m = user.memberships.find((x) => String(x.projectId) === String(projectId));
  return m ? m.role : null;
}

export function canOpenProject(user: AccessUser, projectId: string): boolean {
  return getRoleInProject(user, projectId) !== null;
}

export function canOpenAdminDashboard(user: AccessUser, projectId: string): boolean {
  return getRoleInProject(user, projectId) === "admin";
}

export function canEditDashboardConfig(user: AccessUser, projectId: string): boolean {
  return getRoleInProject(user, projectId) === "admin";
}

export function canSendMessageInProject(user: AccessUser, projectId: string): boolean {
  return canOpenProject(user, projectId);
}

export function canToggleIntegrations(user: AccessUser, projectId: string): boolean {
  return getRoleInProject(user, projectId) === "admin";
}
