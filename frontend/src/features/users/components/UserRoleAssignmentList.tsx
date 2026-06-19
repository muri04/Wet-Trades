import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { RoleService } from '@/services/roleService';
import { UserService } from '@/services/userService';
import { toast } from 'sonner';
import { Role, UserRoleAssignment as UserRoleAssignmentType } from '@/shared/types/role';
import { User } from '@/types/user';

export function UserRoleAssignmentList() {
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: usersResponse, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => await UserService.getAll(),
  });

  // Fetch all available roles
  const { data: roles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => RoleService.getAllRoles(),
  });

  // Fetch all user role assignments for all users
  const { data: allUserRoles = [], isLoading: userRolesLoading } = useQuery({
    queryKey: ['allUserRoles'],
    queryFn: async () => {
      if (!usersResponse?.data) return [];
      
      const allAssignments: Record<number, UserRoleAssignmentType[]> = {};
      
      // Fetch role assignments for each user
      await Promise.all(
        usersResponse.data.map(async (user) => {
          try {
            const userRoles = await RoleService.getUserRoles(parseInt(user.id));
            allAssignments[parseInt(user.id)] = userRoles;
          } catch (error) {
            console.error(`Failed to fetch roles for user ${user.id}:`, error);
            allAssignments[parseInt(user.id)] = [];
          }
        })
      );
      
      return allAssignments;
    },
    enabled: !!usersResponse?.data && usersResponse.data.length > 0,
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, roleId }: { userId: number; roleId: number }) => {
      console.log('Assigning role:', { userId, roleId });
      return await RoleService.assignRole(userId, roleId, null);
    },
    retry: 0,
    onSuccess: () => {
      console.log('Role assigned successfully, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['allUserRoles'] });
      toast.success('Role assigned successfully');
    },
    onError: (error: any) => {
      console.error('Error assigning role:', error);
      toast.error(error?.message || 'Failed to assign role');
    },
  });

  // Remove role mutation
  const removeRoleMutation = useMutation({
    mutationFn: async (userRoleId: number) => {
      console.log('Removing role assignment:', userRoleId);
      return await RoleService.removeUserRole(userRoleId);
    },
    retry: 0,
    onSuccess: () => {
      console.log('Role removed successfully, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['allUserRoles'] });
      toast.success('Role removed successfully');
    },
    onError: (error: any) => {
      console.error('Error removing role:', error);
      toast.error(error?.message || 'Failed to remove role');
    },
  });

  const handleRoleClick = (user: User, role: Role) => {
    console.log('Role clicked:', { user: user.name, role: role.name });
    const userId = parseInt(user.id);
    const userRoles = allUserRoles[userId] || [];
    const hasRole = userRoles.some((ur) => ur.roleId === role.id);

    console.log('Current user roles:', userRoles);
    console.log('Has role?', hasRole);

    if (hasRole) {
      // Remove role
      const userRoleAssignment = userRoles.find((ur) => ur.roleId === role.id);
      if (userRoleAssignment) {
        console.log('Removing role assignment:', userRoleAssignment);
        removeRoleMutation.mutate(userRoleAssignment.id);
      }
    } else {
      // Assign role
      console.log('Assigning new role:', { userId, roleId: role.id });
      assignRoleMutation.mutate({ userId, roleId: role.id });
    }
  };

  const isRoleAssigned = (userId: number, roleId: number): boolean => {
    const userRoles = allUserRoles[userId] || [];
    return userRoles.some((ur) => ur.roleId === roleId);
  };

  if (usersLoading || rolesLoading || userRolesLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  const users = usersResponse?.data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">User Role Assignment</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users.map((user) => (
            <div
              key={user.id}
              className="border rounded-lg p-4 hover:bg-accent/5 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-semibold text-lg truncate">{user.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  {roles.map((role) => {
                    const assigned = isRoleAssigned(parseInt(user.id), role.id);
                    return (
                      <Badge
                        key={role.id}
                        variant={assigned ? 'default' : 'outline'}
                        className={`cursor-pointer transition-all hover:scale-105 ${
                          assigned
                            ? 'bg-foreground text-background hover:bg-foreground/90'
                            : 'hover:bg-accent'
                        }`}
                        onClick={() => handleRoleClick(user, role)}
                      >
                        {role.name.toLowerCase().replace('_', ' ')}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
