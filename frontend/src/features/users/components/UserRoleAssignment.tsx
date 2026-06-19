import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Shield, Plus, X, Loader2 } from 'lucide-react';
import { RoleService } from '@/services/roleService';
import { toast } from 'sonner';
import { Role, UserRoleAssignment as UserRoleAssignmentType } from '@/shared/types/role';

interface UserRoleAssignmentProps {
  userId: number;
}

export function UserRoleAssignment({ userId }: UserRoleAssignmentProps) {
  const queryClient = useQueryClient();
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Fetch all available roles
  const { data: roles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => RoleService.getAllRoles(),
  });

  // Fetch user's current roles
  const { data: userRoles = [], isLoading: userRolesLoading } = useQuery<UserRoleAssignmentType[]>({
    queryKey: ['userRoles', userId],
    queryFn: () => RoleService.getUserRoles(userId),
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: async (roleId: number) => {
      console.log('UserRoleAssignment: Assigning role', { userId, roleId });
      return await RoleService.assignRole(userId, roleId, null);
    },
    retry: 0,
    onSuccess: () => {
      console.log('UserRoleAssignment: Role assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['userRoles', userId] });
      queryClient.invalidateQueries({ queryKey: ['allUserRoles'] });
      toast.success('Role assigned successfully');
      setSelectedRoleId('');
      setIsAssigning(false);
    },
    onError: (error: any) => {
      console.error('UserRoleAssignment: Error assigning role:', error);
      toast.error(error?.message || 'Failed to assign role');
      setIsAssigning(false);
    },
  });

  // Remove role mutation
  const removeRoleMutation = useMutation({
    mutationFn: async (userRoleId: number) => {
      console.log('UserRoleAssignment: Removing role', { userRoleId });
      return await RoleService.removeUserRole(userRoleId);
    },
    retry: 0,
    onSuccess: () => {
      console.log('UserRoleAssignment: Role removed successfully');
      queryClient.invalidateQueries({ queryKey: ['userRoles', userId] });
      queryClient.invalidateQueries({ queryKey: ['allUserRoles'] });
      toast.success('Role removed successfully');
    },
    onError: (error: any) => {
      console.error('UserRoleAssignment: Error removing role:', error);
      toast.error(error?.message || 'Failed to remove role');
    },
  });

  const handleAssignRole = async () => {
    if (!selectedRoleId) {
      toast.error('Please select a role');
      return;
    }
    setIsAssigning(true);
    assignRoleMutation.mutate(parseInt(selectedRoleId));
  };

  const handleRemoveRole = (userRoleAssignment: UserRoleAssignmentType) => {
    removeRoleMutation.mutate(userRoleAssignment.id);
  };

  // Filter out roles that are already assigned
  const availableRoles = roles.filter(
    (role) => !userRoles.some((ur) => ur.roleId === role.id)
  );

  if (rolesLoading || userRolesLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Role Assignments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Roles */}
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-2 block">
            Current Roles
          </label>
          {userRoles.length === 0 ? (
            <p className="text-sm text-muted-foreground">No roles assigned</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {userRoles.map((userRole) => (
                <Badge
                  key={userRole.id}
                  variant="secondary"
                  className="flex items-center gap-1 pr-1"
                >
                  {userRole.roleName}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => handleRemoveRole(userRole)}
                    disabled={removeRoleMutation.isPending}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Assign New Role */}
        {availableRoles.length > 0 && (
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Assign New Role
            </label>
            <div className="flex gap-2">
              <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id.toString()}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAssignRole}
                disabled={!selectedRoleId || isAssigning || assignRoleMutation.isPending}
                size="sm"
              >
                {isAssigning || assignRoleMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-1" />
                    Assign
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {availableRoles.length === 0 && userRoles.length > 0 && (
          <p className="text-sm text-muted-foreground">
            All available roles have been assigned
          </p>
        )}
      </CardContent>
    </Card>
  );
}
