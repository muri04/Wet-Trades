/**
 * Role Service
 * Business logic layer for role management operations
 * 
 * FRONTEND ROLE LOGIC DISABLED
 * All role checks and assignments must be done via backend API.
 * This service now only provides pass-through to backend endpoints.
 */

import { roleApi, AssignRoleRequest } from '@/api/roleApi';
import { Role, UserRoleAssignment, DEFAULT_ROLE_PERMISSIONS, PERMISSION_LABELS, Permission } from '@/shared/types/role';

export class RoleService {
  static async getAllRoles(): Promise<Role[]> {
    try {
      const roles = await roleApi.getAllRoles();

      // Filter to only Admin and User roles (IDs 1 and 2)
      const filteredRoles = roles.filter(role => 
        role.id === 1 || role.id === 2 || 
        role.name === 'Admin' || role.name === 'User'
      );

      if (filteredRoles && filteredRoles.length > 0) {
        console.log('RoleService: Returning filtered roles (Admin and User only):', filteredRoles);
        return filteredRoles;
      }
    } catch (error) {
      console.error('RoleService: Failed to fetch roles from backend, falling back to defaults', error);
    }

    // Fallback: Only return Admin and User from defaults
    return [
      {
        id: 1,
        name: 'Admin',
        description: 'Administrator with full access to all features',
        permissions: DEFAULT_ROLE_PERMISSIONS['Admin'],
      },
      {
        id: 2,
        name: 'User',
        description: 'Standard user with limited access',
        permissions: DEFAULT_ROLE_PERMISSIONS['User'],
      },
    ];
  }

  /**
   * Get a specific role by ID
   */
  static async getRoleById(roleId: number): Promise<Role> {
    return roleApi.getRoleById(roleId);
  }

  /**
   * Get all role assignments for a user
   */
  static async getUserRoles(userId: number): Promise<UserRoleAssignment[]> {
    return roleApi.getUserRoles(userId);
  }

  /**
   * Assign a role to a user
   */
  static async assignRole(
    userId: number,
    roleId: number,
    mainEntityID?: number | null
  ): Promise<void> {
    const request: AssignRoleRequest = {
      userID: userId,
      roleID: roleId,
      mainEntityID: mainEntityID ?? null
    };
    
    await roleApi.assignRole(request);
  }

  /**
   * Remove a role assignment from a user
   */
  static async removeUserRole(userRoleId: number): Promise<void> {
    return roleApi.removeUserRole(userRoleId);
  }

  /**
   * Get all users with a specific role
   */
  static async getUsersByRole(
    roleId: number,
    mainEntityID?: number
  ): Promise<UserRoleAssignment[]> {
    return roleApi.getUsersByRole(roleId, mainEntityID);
  }

  // COMMENTED: Frontend permission logic disabled
  // All permission checks must be performed on backend
  // /**
  //  * Get permissions for a role name (fallback to default if backend unavailable)
  //  */
  // static getPermissionsForRole(roleName: string): Permission[] {
  //   return DEFAULT_ROLE_PERMISSIONS[roleName] || [];
  // }

  // /**
  //  * Check if a user has a specific role
  //  */
  // static userHasRole(
  //   userRoles: UserRoleAssignment[],
  //   roleName: string,
  //   projectId?: number
  // ): boolean {
  //   return userRoles.some(ur => 
  //     ur.roleName === roleName &&
  //     (projectId === undefined || ur.mainEntityID === null || ur.mainEntityID === projectId)
  //   );
  // }

  // /**
  //  * Get effective permissions for a user (aggregated from all roles)
  //  */
  // static getEffectivePermissions(
  //   userRoles: UserRoleAssignment[],
  //   projectId?: number
  // ): Permission[] {
  //   const permissionSet = new Set<Permission>();
  //   
  //   // Filter roles based on project scope
  //   const applicableRoles = userRoles.filter(ur =>
  //     ur.mainEntityID === null || // Global roles
  //     (projectId !== undefined && ur.mainEntityID === projectId) // Project-specific
  //   );
  //   
  //   // Aggregate permissions
  //   applicableRoles.forEach(role => {
  //     role.permissions.forEach(permission => {
  //       permissionSet.add(permission);
  //     });
  //   });
  //   
  //   return Array.from(permissionSet);
  // }
}
