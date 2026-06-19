
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { UserDetailView } from '@/components/UserDetailView';
import { UserService } from '@/services/userService';



export function UserDetail() {
  const { id: userId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => UserService.getById(userId!),
    enabled: !!userId,
  });

  // Transform database user to User interface
  const userData = user?.data || user;
  const transformedUser = userData ? {
    id: userData.id,
    name: userData.full_name || '',
    email: userData.email || '',
    role: userData.role as 'admin' | 'user',
    department: '', // Database doesn't have department field
    status: 'active' as const, // Database doesn't have status field
    createdAt: userData.created_at,
    lastLogin: userData.last_login || undefined,
    phone: userData.phone || undefined,
    avatar: userData.avatar_url || undefined,
  } : null;

  const handleBack = () => {
    navigate('/users');
  };

  const handleEdit = (user: any) => {
    navigate('/users', { state: { editUser: user } });
  };

  if (!userId) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">User Not Found</h2>
        <p className="text-muted-foreground">The requested user could not be found.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">Loading...</h2>
        <p className="text-muted-foreground">Please wait while we load the user details.</p>
      </div>
    );
  }

  if (error || !user || !transformedUser) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">User Not Found</h2>
        <p className="text-muted-foreground">The requested user could not be found.</p>
      </div>
    );
  }

  return (
    <UserDetailView
      user={transformedUser}
      onBack={handleBack}
      onEdit={handleEdit}
    />
  );
}
