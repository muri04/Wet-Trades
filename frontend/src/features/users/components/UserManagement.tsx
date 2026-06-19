
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UsersTable } from '@/components/UsersTable';
import { UserDetailView } from '@/components/UserDetailView';
import { UserDialogs } from '@/components/UserDialogs';
import { useUserMutations } from '@/hooks/useUserMutations';
import { UserService } from '@/services/userService';
import { User } from '@/types/user';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { logUserManagementAction } from '@/utils/security/dataAccessLogger';
import { roleApi } from '@/api/roleApi';
import { useToast } from '@/hooks/use-toast';

export function UserManagement() {
  const { profile } = useAuth();
  const { canManageUsers } = usePermissions();
  const { createUserMutation, deleteUserMutation } = useUserMutations();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const { data: usersResponse = { data: [], error: null }, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await UserService.getAll();
      return response;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const users = (usersResponse.data || []).map((user: User) => {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      roleId: user.roleId,
      userRoleId: user.userRoleId,
      phone: user.phone || '',
      department: user.department || 'General',
      status: user.status,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin || '',
      avatar: user.avatar || ''
    };
  });

  const handleAddUser = () => {
    setIsFormOpen(true);
  };

  const handleViewUser = async (user: User) => {
    await logUserManagementAction('profile_view', user.id);
    setSelectedUser(user);
    setIsDetailOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    setUserToDelete(userId);
    setIsDeleteDialogOpen(true);
  };

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'user') => {
    const user = users.find(u => u.id === userId);
    if (!user || user.role === newRole) return;
    
    await logUserManagementAction('role_change', userId);
    
    // Map role name to roleID: Admin=1, User=2
    const newRoleId = newRole === 'admin' ? 1 : 2;
    const numericUserId = parseInt(userId, 10);
    
    try {
      if (user.userRoleId) {
        // User already has a UserRole record → PUT to update
        await roleApi.updateUserRole({
          id: user.userRoleId,
          userID: numericUserId,
          roleID: newRoleId,
          mainEntityID: null,
        });
      } else {
        // User has no UserRole record → POST to create
        await roleApi.assignRole({
          userID: numericUserId,
          roleID: newRoleId,
          mainEntityID: null,
        });
      }
      
      toast({
        title: "Role Updated",
        description: `User role changed to ${newRole === 'admin' ? 'Admin' : 'User'}.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update role",
        variant: "destructive",
      });
    } finally {
      // ALWAYS invalidate and refetch users list to ensure UI updates immediately
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      await queryClient.refetchQueries({ queryKey: ['users'] });
    }
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      await logUserManagementAction('user_delete', userToDelete);
      deleteUserMutation.mutate(userToDelete);
    }
    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      const newUser = await createUserMutation.mutateAsync(data);
      if (newUser) {
        await logUserManagementAction('user_create', newUser.id);
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error handling is done in mutation callbacks
    }
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
  };

  const handleDetailBack = () => {
    setIsDetailOpen(false);
    setSelectedUser(null);
  };

  if (isDetailOpen && selectedUser) {
    return (
      <UserDetailView
        user={selectedUser}
        onBack={handleDetailBack}
        onEdit={() => {}}
      />
    );
  }

  return (
    <>
      <UsersTable
        users={users}
        onAdd={canManageUsers ? handleAddUser : undefined}
        onDelete={canManageUsers ? handleDeleteUser : undefined}
        onView={handleViewUser}
        onRoleChange={canManageUsers ? handleRoleChange : undefined}
        loading={isLoading}
        canModify={canManageUsers}
      />

      <UserDialogs
        isFormOpen={isFormOpen}
        setIsFormOpen={setIsFormOpen}
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        onFormSubmit={handleFormSubmit}
        onFormCancel={handleFormCancel}
        onConfirmDelete={confirmDelete}
        canModify={canManageUsers}
        isDeleting={deleteUserMutation.isPending}
      />
    </>
  );
}
