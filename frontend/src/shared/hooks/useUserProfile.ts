
import { useQuery } from '@tanstack/react-query';
import { AuthService } from '@/services/newAuthService';

export function useUserProfile() {
  const { data: userProfile, isLoading, error } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => AuthService.getUserProfile(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    userProfile: userProfile || null,
    isLoading,
    error,
  };
}
