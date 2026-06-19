/**
 * Role Management API
 * Handles role and user-role assignment operations
 */

import axios from 'axios';
import { apiService } from './apiService';
import { PagedResponse } from '@/shared/types/api';
import { Role, UserRoleData, UserRoleAssignment } from '@/shared/types/role';
import { logger } from '@/shared/utils/logger';

export interface AssignRoleRequest {
  userID: number;
  roleID: number;
  mainEntityID?: number | null;
}

export interface UpdateUserRoleRequest {
  id: number;
  userID: number;
  roleID: number;
  mainEntityID?: number | null;
}

class RoleApi {
  private readonly endpoints = {
    roles: '/Role',
    userRoles: '/UserRole',
  };

  /**
   * Get all available roles
   */
  async getAllRoles(): Promise<Role[]> {
    try {
      const url = `${apiService.getBaseURL()}${this.endpoints.roles}`;
      logger.api('GET', this.endpoints.roles, { context: 'RoleApi.getAllRoles' });
      
      const response = await axios.get<PagedResponse<Role>>(
        url,
        {
          params: { take: 0, skip: 0 },
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
          },
        }
      );

      logger.debug('Roles fetched successfully', { context: 'RoleApi', count: response.data.data?.length });
      return response.data.data || [];
    } catch (error: any) {
      logger.error('Error fetching roles', error, { 
        context: 'RoleApi.getAllRoles',
        status: error.response?.status 
      });
      throw error;
    }
  }

  /**
   * Get a specific role by ID
   */
  async getRoleById(roleId: number): Promise<Role> {
    try {
      const response = await axios.get<PagedResponse<Role>>(
        `${apiService.getBaseURL()}${this.endpoints.roles}`,
        {
          params: { ID: roleId, take: 1, skip: 0 },
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
          },
        }
      );

      const roles = response.data.data || [];
      if (roles[0]) {
        return roles[0];
      }

      throw new Error('Role not found');
    } catch (error) {
      logger.error('Error fetching role', error, { context: 'RoleApi.getRoleById' });
      throw error;
    }
  }

  /**
   * Get all role assignments for a specific user
   */
  async getUserRoles(userId: number): Promise<UserRoleAssignment[]> {
    try {
      const response = await axios.get<PagedResponse<UserRoleData>>(
        `${apiService.getBaseURL()}${this.endpoints.userRoles}`,
        {
          params: { UserID: userId, take: 0, skip: 0 },
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
          },
        }
      );

      const rows = response.data.data || [];
      return rows.map((ur) => ({
        id: ur.ID,
        userId: ur.UserID,
        roleId: ur.RoleID,
        roleName: ur.Role?.name || 'Unknown',
        mainEntityID: ur.mainEntityID,
        permissions: ur.Role?.permissions || [],
        role: ur.Role,
      }));
    } catch (error) {
      logger.error('Error fetching user roles', error, { context: 'RoleApi.getUserRoles' });
      return [];
    }
  }

  /**
   * Assign a role to a user
   * Returns void - UI refresh handled by React Query invalidation
   */
  async assignRole(request: AssignRoleRequest): Promise<void> {
    try {
      logger.debug('Assigning role', { context: 'RoleApi.assignRole', request });
      
      // Backend expects array and returns 1 on success
      const response = await axios.post<number>(
        `${apiService.getBaseURL()}${this.endpoints.userRoles}`,
        [request],
        {
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.debug('Role assigned successfully', { context: 'RoleApi', response: response.data });
      
      // Backend returns 1 on success - that's all we need
      // Do NOT re-fetch and validate - React Query invalidation will refresh users list
    } catch (error: any) {
      logger.error('Error assigning role', error, { context: 'RoleApi.assignRole' });
      throw new Error(error.response?.data?.message || error.message || 'Failed to assign role');
    }
  }

  /**
   * Update an existing user role assignment
   * Returns void - UI refresh handled by React Query invalidation
   */
  async updateUserRole(request: UpdateUserRoleRequest): Promise<void> {
    try {
      logger.debug('Updating user role', { context: 'RoleApi.updateUserRole', request });
      
      const response = await axios.put<number>(
        `${apiService.getBaseURL()}${this.endpoints.userRoles}`,
        [request],
        {
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
            'Content-Type': 'application/json',
          },
        }
      );

      logger.debug('User role updated successfully', { context: 'RoleApi', response: response.data });
      
      // Backend returns 1 on success - that's all we need
      // Do NOT re-fetch and validate - React Query invalidation will refresh users list
    } catch (error: any) {
      logger.error('Failed to update user role', error, { context: 'RoleApi.updateUserRole' });
      throw new Error(error.response?.data?.message || error.message || 'Failed to update user role');
    }
  }

  /**
   * Remove a role assignment from a user
   */
  async removeUserRole(userRoleId: number): Promise<void> {
    // Confirm deletion before proceeding
    const confirmed = window.confirm('Are you sure you want to remove this role assignment? This action cannot be undone!');
    if (!confirmed) {
      logger.debug('User role removal cancelled by user', { context: 'RoleApi', userRoleId });
      return;
    }

    try {
      await axios.delete(
        `${apiService.getBaseURL()}${this.endpoints.userRoles}`,
        {
          params: { ID: userRoleId },
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
          },
        }
      );

      logger.debug('User role removed successfully', { context: 'RoleApi', userRoleId });
    } catch (error) {
      logger.error('Error removing user role', error, { context: 'RoleApi.removeUserRole' });
      throw error;
    }
  }

  /**
   * Get all users with a specific role
   */
  async getUsersByRole(roleId: number, mainEntityID?: number): Promise<UserRoleAssignment[]> {
    try {
      const params: Record<string, any> = { RoleID: roleId, take: 0, skip: 0 };
      if (mainEntityID !== undefined) {
        params.mainEntityID = mainEntityID;
      }

      const response = await axios.get<PagedResponse<UserRoleData>>(
        `${apiService.getBaseURL()}${this.endpoints.userRoles}`,
        {
          params,
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
          },
        }
      );

      const rows = response.data.data || [];
      return rows.map((ur) => ({
        id: ur.ID,
        userId: ur.UserID,
        roleId: ur.RoleID,
        roleName: ur.Role?.name || 'Unknown',
        mainEntityID: ur.mainEntityID,
        permissions: ur.Role?.permissions || [],
        role: ur.Role,
      }));
    } catch (error) {
      logger.error('Error fetching users by role', error, { context: 'RoleApi.getUsersByRole' });
      return [];
    }
  }
}

export const roleApi = new RoleApi();
