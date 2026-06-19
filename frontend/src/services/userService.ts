import { userApi, BackendUser, CreateUserRequest, UpdateUserRequest } from '@/api/userApi';
import { User } from '@/types/user';

/**
 * UserService - Facade for user management operations
 */
export class UserService {
  private static mapBackendUser(backendUser: BackendUser): User {
    const userRoleEntry = backendUser.userRole?.[0];
    const roleName = userRoleEntry?.role?.name || backendUser.role || 'User';
    const roleId = userRoleEntry?.roleID ?? (userRoleEntry as any)?.RoleID ?? 2;
    const userRoleId = userRoleEntry?.id ?? (userRoleEntry as any)?.ID;

    return {
      id: backendUser.id.toString(),
      name: backendUser.name,
      email: backendUser.email,
      username: backendUser.username,
      role: this.mapBackendRole(roleName),
      roleId,
      userRoleId,
      department: backendUser.department,
      status: this.mapBackendStatus(backendUser.status),
      createdAt: backendUser.createdAt,
      lastLogin: backendUser.lastLogin,
      phone: backendUser.phone,
      avatar: backendUser.avatar || '',
    };
  }

  private static mapBackendRole(backendRole: string): User['role'] {
    return backendRole === 'Admin' ? 'admin' : 'user';
  }

  private static mapFrontendRole(frontendRole: User['role']): string {
    return frontendRole === 'admin' ? 'Admin' : 'User';
  }

  private static mapBackendStatus(backendStatus: string): User['status'] {
    const statusLower = backendStatus.toLowerCase();
    if (statusLower === 'active') return 'active';
    if (statusLower === 'suspended') return 'suspended';
    return 'inactive';
  }

  private static mapFrontendStatus(frontendStatus: User['status']): string {
    const statusMap: Record<User['status'], string> = {
      'active': 'Active',
      'inactive': 'Inactive',
      'suspended': 'Suspended',
    };
    return statusMap[frontendStatus] || 'Inactive';
  }

  static async getAll() {
    try {
      const response = await userApi.getAll(0, 0);
      const users = response.data.map(backendUser => UserService.mapBackendUser(backendUser));
      return { data: users, error: null };
    } catch (error: any) {
      return { data: [], error: error.message };
    }
  }

  static async getById(id: string) {
    try {
      const backendUser = await userApi.getById(parseInt(id, 10));
      return { data: UserService.mapBackendUser(backendUser), error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  static async create(userData: Partial<User> & { password: string }) {
    try {
      const now = new Date().toISOString();
      const createRequest: CreateUserRequest = {
        name: userData.name || '',
        email: userData.email || '',
        username: userData.username || userData.email || '',
        passwordHashed: userData.password,
        role: this.mapFrontendRole(userData.role || 'user'),
        department: userData.department || 'General',
        status: 'Active',
        createdAt: now,
        lastLogin: now,
        phone: userData.phone || '',
        avatar: userData.avatar || '',
      };

      const result = await userApi.create(createRequest);
      if (result === 1) {
        return { 
          data: { id: '0', ...userData, status: 'active' as const, createdAt: now, lastLogin: now } as User, 
          error: null 
        };
      }
      throw new Error('Failed to create user');
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  static async update(id: string, userData: Partial<User>, originalUser?: any) {
    try {
      const currentData = originalUser || {};
      const updateRequest: UpdateUserRequest = {
        id: parseInt(id, 10),
        name: userData.name || currentData.name || '',
        email: userData.email || currentData.email || '',
        username: userData.username || currentData.username || userData.email || currentData.email || '',
        passwordHashed: currentData.passwordHashed || '',
        role: userData.role ? this.mapFrontendRole(userData.role) : this.mapFrontendRole(currentData.role || 'user'),
        department: userData.department || currentData.department || 'General',
        status: userData.status ? this.mapFrontendStatus(userData.status) : this.mapFrontendStatus(currentData.status || 'active'),
        createdAt: currentData.createdAt || new Date().toISOString(),
        lastLogin: currentData.lastLogin || new Date().toISOString(),
        phone: userData.phone !== undefined ? userData.phone : (currentData.phone || ''),
        avatar: userData.avatar !== undefined ? userData.avatar : (currentData.avatar || ''),
      };

      const result = await userApi.update(updateRequest);
      if (result === 1) {
        return { 
          data: {
            id,
            ...userData,
            name: updateRequest.name,
            email: updateRequest.email,
            username: updateRequest.username,
            role: this.mapBackendRole(updateRequest.role),
            department: updateRequest.department,
            status: this.mapBackendStatus(updateRequest.status),
          } as User, 
          error: null 
        };
      }
      throw new Error('Failed to update user');
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  static async delete(id: string) {
    try {
      await userApi.delete(parseInt(id, 10));
      return { data: null, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  static async getUsersByRole(role: string) {
    try {
      const backendRole = this.mapFrontendRole(role as User['role']);
      const response = await userApi.getUsersByRole(backendRole, 0, 0);
      const users = response.data.map(backendUser => UserService.mapBackendUser(backendUser));
      return { data: users, error: null };
    } catch (error: any) {
      return { data: [], error: error.message };
    }
  }
}

export const userService = new UserService();
