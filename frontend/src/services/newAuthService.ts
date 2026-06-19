import { authApi, AuthResponse, UserProfile, LoginRequest } from '@/api/authApi';

export class AuthService {
  static async signIn(username: string, password: string): Promise<{ data?: AuthResponse; error?: any }> {
    try {
      const loginData: LoginRequest = { username, password };
      const data = await authApi.login(loginData);
      return { data };
    } catch (error) {
      return { error };
    }
  }

  static async signOut(): Promise<void> {
    await authApi.logout();
  }

  static async getCurrentUser() {
    try {
      const userProfile = await authApi.getCurrentUser();
      return userProfile ? { 
        id: userProfile.id, 
        email: userProfile.email,
        username: userProfile.username,
        user_metadata: { name: userProfile.name }
      } : null;
    } catch {
      return null;
    }
  }

  static async getUserProfile(): Promise<UserProfile | null> {
    try {
      return await authApi.getProfile();
    } catch {
      return null;
    }
  }

  static async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    return authApi.updateProfile(updates);
  }

  static onAuthStateChange(callback: (user: any) => void) {
    const checkAuthState = async () => {
      try {
        const user = await this.getCurrentUser();
        callback(user);
      } catch {
        callback(null);
      }
    };
    checkAuthState();
    return { unsubscribe: () => {} };
  }

  static async getSession() {
    try {
      const profile = await authApi.getProfile();
      if (!profile) return null;
      return {
        user: {
          id: profile.id,
          email: profile.email,
          username: profile.username,
          user_metadata: { name: profile.name },
        },
        profile,
        access_token: localStorage.getItem('access_token'),
        refresh_token: localStorage.getItem('refresh_token'),
      };
    } catch {
      return null;
    }
  }
}

export const authService = AuthService;
