import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { UserService } from '@/services/userService';
import { userApi } from '@/api/userApi';
import { roleApi } from '@/api/roleApi';

// Generate cryptographically secure password
function generateSecurePassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
  const length = 16;
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }
  
  // Ensure at least one of each required character type
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/.test(password);
  
  if (!hasUpper || !hasLower || !hasNumber || !hasSymbol) {
    // Regenerate if requirements not met
    return generateSecurePassword();
  }
  
  return password;
}

export function useUserMutations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createUserMutation = useMutation({
    retry: 0, // Prevent React Query from retrying and causing duplicate API calls
    mutationFn: async (userData: any) => {
      // Step 0: Check if user with this email already exists
      const existingCheck = await userApi.getAll(0, 0);
      const existingUser = existingCheck.data.find(u => u.email === userData.email);
      if (existingUser) {
        throw new Error(`User with email ${userData.email} already exists`);
      }

      // Generate a secure random password
      const generatedPassword = generateSecurePassword();
      
      // Generate name from email (e.g., "user" from "user@example.com")
      const emailName = userData.email.split('@')[0];
      const formattedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
      
      // Step 1: Create the user (role field is empty - role comes from UserRole table)
      await userApi.create({
        name: formattedName,
        email: userData.email,
        username: userData.email,
        passwordHashed: generatedPassword,
        role: '', // Empty - role is managed via UserRole table
        department: 'General',
        status: 'Active',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        phone: '',
        avatar: '',
      });
      
      // Step 2: Fetch the newly created user to get their ID (sort by ID desc to get latest)
      const usersResponse = await userApi.getAll(0, 0);
      const newUser = usersResponse.data
        .filter(u => u.email === userData.email)
        .sort((a, b) => b.id - a.id)[0]; // Get most recently created by ID
      
      if (!newUser) {
        throw new Error('Failed to find newly created user');
      }
      
      // Step 3: Assign the role via UserRole endpoint (only once!)
      const roleId = userData.role === 'admin' ? 1 : 2;
      await roleApi.assignRole({
        userID: newUser.id,
        roleID: roleId,
        mainEntityID: null,
      });
      
      // Show password to admin so they can share it
      toast({
        title: "User Created",
        description: `User created with temporary password: ${generatedPassword}`,
        duration: 10000,
      });
      
      return { id: newUser.id.toString(), email: userData.email, role: userData.role };
    },
    onSuccess: async () => {
      // Invalidate AND refetch users list to ensure immediate UI update
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      await queryClient.refetchQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user. Please try again.",
        variant: "destructive"
      });
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, userData, originalUser }: { id: string; userData: any; originalUser?: any }) => {
      console.log('Updating user with ID:', id, 'Data:', userData, 'Original:', originalUser);
      
      const updateData = {
        name: userData.name,
        email: userData.email,
        username: userData.username,
        role: userData.role,
        department: userData.department,
        phone: userData.phone,
        avatar: userData.avatar,
        status: userData.status,
      };
      
      console.log('Mapped update data:', updateData);
      
      const result = await UserService.update(id, updateData, originalUser);
      console.log('Update result:', result);
      
      // Check for errors and throw if present
      if (result.error) {
        throw new Error(result.error);
      }
      
      return result.data;
    },
    onSuccess: (data) => {
      console.log('User update successful:', data);
      // Invalidate all related queries to refresh data everywhere
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['auth'] });
      // Force a complete refresh of the users table
      queryClient.refetchQueries({ queryKey: ['users'] });
      toast({
        title: "User updated",
        description: "The user has been successfully updated.",
      });
    },
    onError: (error: any) => {
      console.error('Update user mutation error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update user",
        variant: "destructive"
      });
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      console.log('Deleting user with ID:', userId);
      const result = await UserService.delete(userId);
      console.log('Delete result:', result);

      // Surface service-level errors to the mutation so onError can handle them
      if (result.error) {
        throw new Error(result.error);
      }

      return result;
    },
    onSuccess: () => {
      // Invalidate both users list and user profile queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      toast({
        title: "User profile deleted",
        description: "The user profile has been successfully deleted.",
      });
    },
    onError: (error: any) => {
      console.error('Delete user mutation error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive"
      });
    }
  });

  return {
    createUserMutation,
    updateUserMutation,
    deleteUserMutation
  };
}