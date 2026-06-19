
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthService } from '@/services/newAuthService';
import { UserProfile } from '@/api/authApi';
import { useQueryClient } from '@tanstack/react-query';
import { getPrimaryRoleFromToken, decodeToken, isTokenExpired, getUserIdFromToken } from '@/shared/utils/jwtDecoder';

export type UserRole = 'Admin' | 'User';

interface AuthContextType {
  user: any | null;
  session: any | null;
  profile: UserProfile | null;
  userRole: UserRole;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
   signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('User');
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  // Extract user role from JWT token
  const extractRoleFromToken = (token: string | null): UserRole => {
    if (!token) return 'User';
    try {
      const role = getPrimaryRoleFromToken(token);
      return (role === 'Admin' ? 'Admin' : 'User') as UserRole;
    } catch {
      return 'User';
    }
  };

  useEffect(() => {
    // Restore auth state from the JWT already in localStorage.
    // NO network call — decode the token synchronously and set state immediately.
    // Profile is fetched lazily in the background only after a fresh signIn.
    const token = localStorage.getItem('access_token');

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      if (isTokenExpired(token)) {
        localStorage.removeItem('access_token');
        setLoading(false);
        return;
      }

      const payload = decodeToken(token);
      const userId  = getUserIdFromToken(token);
      const role    = extractRoleFromToken(token);

      setUser({ id: userId, username: payload.sub });
      setSession({ user: { id: userId }, access_token: token });
      setUserRole(role);
    } catch {
      // Malformed token — clear it
      localStorage.removeItem('access_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async (userId: number | string) => {
    try {
      setProfile(null);
      const userProfile = await AuthService.getUserProfile();
      setProfile(userProfile);
    } catch (error) {
      console.error('AuthProvider: Error fetching user profile:', error);
    }
  };

  const signIn = async (username: string, password: string) => {
    try {
      queryClient.clear();
      setProfile(null);
      
      const result = await AuthService.signIn(username, password);
      
      if (result.data) {
        const token = result.data.accessToken;
        const userId = localStorage.getItem('user_id');
        
        const role = extractRoleFromToken(token);
        setUserRole(role);
        
        const sessionData = { 
          user: { id: userId ? parseInt(userId) : undefined }, 
          access_token: token 
        };
        const userData = { id: userId ? parseInt(userId) : undefined, username };
        
        setSession(sessionData);
        setUser(userData);
        
        // Fetch full profile in background (non-blocking)
        setTimeout(() => {
          AuthService.getUserProfile()
            .then(userProfile => {
              if (userProfile) {
                setProfile(userProfile);
                setUser({ id: userProfile.id, username: userProfile.username });
                // Only invalidate the BFF queries that need fresh data after login.
                // DO NOT call invalidateQueries() with no filter — it triggers
                // a refetch of ALL cached queries (projects, trades, etc.) simultaneously.
                queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard'] });
              }
            })
            .catch(err => {
              console.error('Background profile fetch failed:', err);
            });
        }, 0);
      }
      
      return { error: result.error };
    } catch (error) {
      console.error('Sign in failed:', error);
      return { error };
    }
  };


  const signOut = async () => {
    // Sign out attempt
    try {
      await AuthService.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      setUserRole('User');
      // Clear all cached data to prevent stale data
      queryClient.clear();
    } catch (error) {
      console.error('AuthProvider: Sign out error:', error);
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    // Update profile attempt
    try {
      const updatedProfile = await AuthService.updateProfile(updates);
      setProfile(updatedProfile);
      // Invalidate user-related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return updatedProfile;
    } catch (error) {
      console.error('AuthProvider: Update profile error:', error);
      throw error;
    }
  };

  const contextValue: AuthContextType = {
    user,
    session,
    profile,
    userRole,
    loading,
    signIn,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
