import { apiService } from './apiService';
import { PagedResponse } from '@/shared/types/api';
import { decodeToken, isTokenExpired, getUserIdFromToken } from '@/shared/utils/jwtDecoder';
import { logger } from '@/shared/utils/logger';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  company?: string;
  phone?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface UserRoleAssignment {
  id: number;
  userId: number;
  roleId: number;
  roleName: string;
  mainEntityID: number | null;
  permissions: string[];
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  name: string;
  department?: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin?: string;
}

class AuthApi {
  private readonly endpoints = {
    getToken: '/Auth/GetToken',
    refreshToken: '/Auth/RefreshToken',
    getTokenFromIDToken: '/Auth/GetTokenFromIDToken',
    user: '/User',
  };

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    // Migrate old auth_token if present
    const oldAuthToken = localStorage.getItem('auth_token');
    if (oldAuthToken) {
      localStorage.setItem('access_token', oldAuthToken);
      localStorage.removeItem('auth_token');
    }

    const response = await apiService.post<unknown>(this.endpoints.getToken, {
      Username: credentials.username,
      Password: credentials.password
    });

    const payload = (response as { data?: unknown }).data || response;
    const obj = payload as Record<string, unknown>;
    const dataObj = (obj.data as Record<string, unknown>) || {};

    const accessToken = 
      obj.accessToken || obj.AccessToken || obj.token || obj.Token ||
      dataObj.accessToken || dataObj.AccessToken;

    const refreshToken =
      obj.refreshToken || obj.RefreshToken || obj.refresh_token || dataObj.refreshToken;

    if (!accessToken || !refreshToken) {
      throw new Error('Login failed - invalid response format');
    }

    localStorage.setItem('access_token', accessToken as string);
    localStorage.setItem('refresh_token', refreshToken as string);

    // Extract user ID from response or token
    const userObj = (obj.user || dataObj.user || {}) as Record<string, unknown>;
    const idCandidates = [
      userObj.ID, userObj.id,
      obj.userId, obj.UserID, obj.ID, obj.id,
      dataObj.userId, dataObj.UserID,
    ];

    let userIdFromResponse: number | null = null;
    for (const v of idCandidates) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        userIdFromResponse = v;
        break;
      }
      if (typeof v === 'string' && /^\d+$/.test(v)) {
        userIdFromResponse = parseInt(v, 10);
        break;
      }
    }

    const userId = userIdFromResponse ?? getUserIdFromToken(accessToken as string);
    if (userId) {
      localStorage.setItem('user_id', userId.toString());
    }
    localStorage.setItem('last_username', credentials.username);

    apiService.setAuthToken(accessToken as string);
    logger.debug('Login successful', { context: 'AuthApi.login' });
    
    return { accessToken: accessToken as string, refreshToken: refreshToken as string };
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await apiService.post<unknown>('/User', [{
      email: userData.email,
      password: userData.password,
      name: userData.fullName,
      Username: userData.email,
      phone: userData.phone,
      company: userData.company,
      status: 'active'
    }]);

    const obj = response as { success?: boolean };
    if (obj.success) {
      return this.login({
        username: userData.email,
        password: userData.password
      });
    }

    throw new Error('Registration failed');
  }

  async logout(): Promise<void> {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    apiService.clearAuth();
  }

  async getProfile(): Promise<UserProfile> {
    const token = localStorage.getItem('access_token');
    if (!token) throw new Error('No access token');

    let userId = getUserIdFromToken(token);
    if (!userId) {
      const storedId = localStorage.getItem('user_id');
      if (storedId) userId = parseInt(storedId);
    }

    let url: string;
    let fetchMethod: 'id' | 'username' = 'id';

    if (userId) {
      const whereClause = encodeURIComponent(`ID=${userId}`);
      url = `${this.endpoints.user}?where=${whereClause}&take=1&skip=0`;
    } else {
      fetchMethod = 'username';
      const username = localStorage.getItem('last_username') || decodeToken(token)?.sub;
      if (!username) {
        throw new Error('No user ID or username available');
      }

      const safeUsername = String(username).replace(/"/g, '\\"');
      const expressions = [
        `Username=="${safeUsername}"`,
        `Username.Equals("${safeUsername}")`,
        `string.Equals(Username, "${safeUsername}")`
      ];

      for (const expr of expressions) {
        const whereClause = encodeURIComponent(expr);
        const trialUrl = `${this.endpoints.user}?where=${whereClause}&take=1&skip=0`;

        try {
          const response = await apiService.get<PagedResponse<unknown>>(trialUrl);
          const payload = (response as { success?: boolean; data?: unknown }).success 
            ? (response as { data: unknown }).data 
            : response;
          const collection = Array.isArray((payload as { data?: unknown[] }).data) 
            ? (payload as { data: unknown[] }).data 
            : [];

          if (collection.length > 0) {
            return this.mapUserToProfile(collection[0] as Record<string, unknown>);
          }
        } catch {
          // Try next expression
        }
      }

      throw new Error('Failed to get profile by username');
    }

    // Fetch by ID path
    const response = await apiService.get<PagedResponse<unknown>>(url);
    const payload = (response as { success?: boolean; data?: unknown }).success 
      ? (response as { data: unknown }).data 
      : response;
    const dataPayload = payload as { data?: unknown[] };
    const collection = Array.isArray(dataPayload.data) ? dataPayload.data : [];

    if (collection.length > 0) {
      return this.mapUserToProfile(collection[0] as Record<string, unknown>);
    }

    throw new Error('Failed to get profile');
  }

  private mapUserToProfile(user: Record<string, unknown>): UserProfile {
    const rawId = (user.ID ?? user.id) as number | string | undefined;
    let numericId: number = 0;

    if (typeof rawId === 'number' && Number.isFinite(rawId)) {
      numericId = rawId;
    } else if (typeof rawId === 'string' && /^\d+$/.test(rawId)) {
      numericId = parseInt(rawId, 10);
    }

    // Update stored user_id if needed
    if (numericId) {
      const currentStoredId = localStorage.getItem('user_id');
      if (!currentStoredId || currentStoredId === 'null' || parseInt(currentStoredId) !== numericId) {
        localStorage.setItem('user_id', numericId.toString());
      }
    }

    return {
      id: numericId,
      username: (user.Username ?? user.username) as string,
      email: user.email as string,
      name: user.name as string,
      department: user.department as string | undefined,
      phone: user.phone as string | undefined,
      avatar: user.avatar as string | undefined,
      status: (user.status as 'active' | 'inactive' | 'suspended') || 'active',
      createdAt: user.createdAt as string,
      lastLogin: user.lastLogin as string | undefined,
    };
  }

  async getProfileByUsername(username: string): Promise<UserProfile> {
    const userId = localStorage.getItem('user_id');
    if (!userId) throw new Error('No user ID stored');
    return this.getProfile();
  }

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    const currentProfile = await this.getProfile();
    const response = await apiService.post<unknown>(this.endpoints.user, [{
      ID: currentProfile.id,
      ...updates
    }]);

    const obj = response as { success?: boolean };
    if (obj.success) {
      return this.getProfile();
    }
    throw new Error('Failed to update profile');
  }

  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await apiService.post<unknown>(this.endpoints.refreshToken, { token: refreshToken });
    const tokens = ((response as { data?: unknown }).data || response) as { accessToken?: string; refreshToken?: string };

    if (tokens.accessToken && tokens.refreshToken) {
      localStorage.setItem('access_token', tokens.accessToken);
      localStorage.setItem('refresh_token', tokens.refreshToken);
      apiService.setAuthToken(tokens.accessToken);
      return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
    }

    throw new Error('Token refresh failed');
  }

  async getCurrentUser(): Promise<UserProfile | null> {
    const token = localStorage.getItem('access_token');
    if (!token || isTokenExpired(token)) return null;

    try {
      return await this.getProfile();
    } catch {
      return null;
    }
  }
}

export const authApi = new AuthApi();
