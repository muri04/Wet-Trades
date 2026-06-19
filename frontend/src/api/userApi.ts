import axios from 'axios';
import { apiService } from './apiService';
import { logger } from '@/shared/utils/logger';

// UserRole entry from backend
export interface BackendUserRoleEntry {
  id: number;
  userID: number;
  mainEntityID: number | null;
  roleID: number;
  role: {
    id: number;
    name: string;
  };
}

export interface BackendUser {
  id: number;
  name: string;
  email: string;
  username: string;
  passwordHashed: string;
  role: string;
  department: string;
  status: string;
  createdAt: string;
  lastLogin: string;
  phone: string;
  avatar: string;
  userRole?: BackendUserRoleEntry[];
}

export interface BackendUserListResponse {
  data: BackendUser[];
  count: number;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  username: string;
  passwordHashed: string;
  role: string;
  department: string;
  status: string;
  createdAt: string;
  lastLogin: string;
  phone: string;
  avatar: string;
}

export interface UpdateUserRequest extends CreateUserRequest {
  id: number;
}

class UserApi {
  private readonly endpoint = '/User';

  async getAll(take = 0, skip = 0): Promise<BackendUserListResponse> {
    try {
      const response = await axios.get<BackendUserListResponse>(
        `${apiService.getBaseURL()}${this.endpoint}`,
        {
          params: { includes: 'UserRole.Role', take, skip },
          headers: { Authorization: `Bearer ${apiService.getAuthToken()}` },
        }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch users', error, { context: 'UserApi.getAll' });
      throw new Error('Failed to fetch users');
    }
  }

  async getById(id: number): Promise<BackendUser> {
    try {
      const response = await axios.get<BackendUser>(
        `${apiService.getBaseURL()}${this.endpoint}/${id}`,
        {
          headers: { Authorization: `Bearer ${apiService.getAuthToken()}` },
        }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch user', error, { context: 'UserApi.getById', id });
      throw new Error('Failed to fetch user');
    }
  }

  async create(userData: CreateUserRequest): Promise<number> {
    try {
      const response = await axios.post<number>(
        `${apiService.getBaseURL()}${this.endpoint}`,
        [userData],
        {
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to create user', error, { context: 'UserApi.create' });
      throw new Error('Failed to create user');
    }
  }

  async update(userData: UpdateUserRequest): Promise<number> {
    try {
      const response = await axios.put<number>(
        `${apiService.getBaseURL()}${this.endpoint}`,
        [userData],
        {
          headers: {
            Authorization: `Bearer ${apiService.getAuthToken()}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to update user', error, { context: 'UserApi.update', id: userData.id });
      throw new Error('Failed to update user');
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await axios.delete(
        `${apiService.getBaseURL()}${this.endpoint}`,
        {
          params: { IDs: id.toString() },
          headers: { Authorization: `Bearer ${apiService.getAuthToken()}` },
        }
      );
    } catch (error) {
      logger.error('Failed to delete user', error, { context: 'UserApi.delete', id });
      throw new Error('Failed to delete user');
    }
  }

  async getUsersByRole(role: string, take = 0, skip = 0): Promise<BackendUserListResponse> {
    try {
      const response = await axios.get<BackendUserListResponse>(
        `${apiService.getBaseURL()}${this.endpoint}`,
        {
          params: { role, take, skip },
          headers: { Authorization: `Bearer ${apiService.getAuthToken()}` },
        }
      );
      return response.data;
    } catch (error) {
      logger.error('Failed to fetch users by role', error, { context: 'UserApi.getUsersByRole', role });
      throw new Error('Failed to fetch users by role');
    }
  }
}

export const userApi = new UserApi();
