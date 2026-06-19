/**
 * Role and Permission Type Definitions
 * Defines the structure for dynamic role-based access control
 * 
 * IMPORTANT: These types are READ-ONLY from backend.
 * All role assignments and permission checks are enforced by backend.
 * Frontend displays this data but does NOT enforce authorization.
 * 
 * Backend endpoints for role management:
 * - GET /Role - Fetch all roles
 * - GET /UserRole?UserID={id} - Fetch user's roles
 * - POST /UserRole - Assign role (admin only, backend enforced)
 * - DELETE /UserRole?ID={id} - Remove role (admin only, backend enforced)
 * 
 * SECURITY: Never rely on these types for authorization in frontend code.
 */

export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions: Permission[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UserRoleAssignment {
  id: number;
  userId: number;
  roleId: number;
  roleName: string;
  mainEntityID: number | null; // null = global role, number = project-specific
  permissions: Permission[];
  role?: Role;
}

export interface UserRoleData {
  ID: number;
  UserID: number;
  RoleID: number;
  mainEntityID: number | null;
  Role?: Role;
}

export type Permission = 
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'manage_users'
  | 'view_reports'
  | 'manage_projects'
  | 'manage_subcontractors'
  | 'manage_trades'
  | 'manage_responsibilities'
  | 'manage_subcontracts';

export const PERMISSION_LABELS: Record<Permission, string> = {
  read: 'View Data',
  create: 'Create New Items',
  update: 'Edit Existing Items',
  delete: 'Delete Items',
  manage_users: 'Manage Users & Roles',
  view_reports: 'View Reports',
  manage_projects: 'Manage Projects',
  manage_subcontractors: 'Manage Subcontractors',
  manage_trades: 'Manage Trades',
  manage_responsibilities: 'Manage Responsibilities',
  manage_subcontracts: 'Manage Subcontracts',
};

// Default role configurations (fallback if backend is unavailable)
export const DEFAULT_ROLE_PERMISSIONS: Record<string, Permission[]> = {
  // New roles (capitalized)
  'Admin': [
    'read', 'create', 'update', 'delete',
    'manage_users', 'view_reports', 'manage_projects',
    'manage_subcontractors', 'manage_trades',
    'manage_responsibilities', 'manage_subcontracts'
  ],
  'User': ['read', 'view_reports'],
  // Lowercase variants
  'admin': [
    'read', 'create', 'update', 'delete',
    'manage_users', 'view_reports', 'manage_projects',
    'manage_subcontractors', 'manage_trades',
    'manage_responsibilities', 'manage_subcontracts'
  ],
  'user': ['read', 'view_reports'],
  // Legacy roles
  'procurement_manager': [
    'read', 'create', 'update', 'delete',
    'view_reports', 'manage_projects',
    'manage_subcontractors', 'manage_trades',
    'manage_responsibilities', 'manage_subcontracts'
  ],
  'procurement_engineer': [
    'read', 'create', 'update', 'delete',
    'view_reports', 'manage_subcontractors',
    'manage_trades', 'manage_responsibilities',
    'manage_subcontracts'
  ],
  'viewer': ['read', 'view_reports']
};
