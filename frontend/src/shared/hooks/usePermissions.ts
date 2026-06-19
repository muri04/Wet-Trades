/**
 * ROLE-BASED PERMISSIONS
 *
 * This hook provides role-based permission checking based on JWT token roles.
 * The role is extracted from the JWT token issued by the backend.
 *
 * IMPORTANT: While frontend checks improve UX, the backend MUST still enforce
 * all authorization via API endpoints and database RLS policies.
 * Frontend checks can be bypassed by malicious users.
 */

import { useAuth, UserRole } from "./useAuth";

export type Permission =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "manage_users"
  | "view_reports"
  | "manage_projects"
  | "manage_subcontractors"
  | "manage_trades"
  | "manage_responsibilities"
  | "manage_subcontracts";

// Define permissions for each role
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  Admin: [
    "read",
    "create",
    "update",
    "delete",
    "manage_users",
    "view_reports",
    "manage_projects",
    "manage_subcontractors",
    "manage_trades",
    "manage_responsibilities",
    "manage_subcontracts",
  ],
  User: [
    "read",
    "create",
    "update",
    "delete",
    "view_reports",
    "manage_projects",
    "manage_subcontractors",
    "manage_trades",
    "manage_responsibilities",
    "manage_subcontracts",
    ,
  ],
};

interface PermissionsHookResult {
  userRole: UserRole;
  userPermissions: Permission[];
  hasPermission: (permission: Permission) => boolean;
  canManageUsers: boolean;
  canModify: boolean;
  canDelete: boolean;
  canViewReports: boolean;
  isAdmin: boolean;
}

export function usePermissions(): PermissionsHookResult {
  const { userRole, loading } = useAuth();

  if (loading) {
    return {
      userRole: "User",
      userPermissions: [],
      hasPermission: () => false,
      canManageUsers: false,
      canModify: false,
      canDelete: false,
      canViewReports: false,
      isAdmin: false,
    };
  }

  const userPermissions = ROLE_PERMISSIONS[userRole] || [];

  const hasPermission = (permission: Permission): boolean => {
    return userPermissions.includes(permission);
  };

  const isAdmin = userRole === "Admin";
  const canManageUsers = hasPermission("manage_users");
  const canModify = hasPermission("update");
  const canDelete = hasPermission("delete");
  const canViewReports = hasPermission("view_reports");

  return {
    userRole,
    userPermissions,
    hasPermission,
    canManageUsers,
    canModify,
    canDelete,
    canViewReports,
    isAdmin,
  };
}
