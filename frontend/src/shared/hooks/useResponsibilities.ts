import { useQuery, useQueryClient } from '@tanstack/react-query';
import { responsibilityService } from '@/services';
import { Responsibility } from '@/types/responsibility';
import { useToast } from '@/hooks/use-toast';

export function useResponsibilities() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: responsibilitiesData, refetch: refetchResponsibilities, isLoading: responsibilitiesLoading } = useQuery({
    queryKey: ['responsibilities'],
    queryFn: () => responsibilityService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // list data comes from /api/app/bootstrap via DataContext
  });

  const addResponsibility = async (data: Partial<Responsibility>): Promise<void> => {
    try {
      await responsibilityService.create({
        name: data.name!,
        description: data.description || '',
        category: data.category || ''
      });
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Responsibility created successfully",
      });
    } catch (error) {
      console.error('Error adding responsibility:', error);
      toast({
        title: "Error",
        description: "Failed to add responsibility",
        variant: "destructive"
      });
      throw error;
    }
  };

  const updateResponsibility = async (id: string, data: Partial<Responsibility>): Promise<void> => {
    try {
      await responsibilityService.update(id, {
        name: data.name,
        description: data.description,
        category: data.category
      });
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Responsibility updated successfully",
      });
    } catch (error) {
      console.error('Error updating responsibility:', error);
      toast({
        title: "Error",
        description: "Failed to update responsibility",
        variant: "destructive"
      });
      throw error;
    }
  };

  const deleteResponsibility = async (id: string): Promise<void> => {
    try {
      await responsibilityService.delete(id);
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      toast({
        title: "Success",
        description: "Responsibility deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting responsibility:', error);
      toast({
        title: "Error",
        description: "Failed to delete responsibility",
        variant: "destructive"
      });
      throw error;
    }
  };

  return {
    responsibilities: (responsibilitiesData?.items || []).map(r => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      category: r.category || '',
      isActive: true,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt
    })),
    count: responsibilitiesData?.count || 0,
    addResponsibility,
    updateResponsibility,
    deleteResponsibility,
    isLoading: responsibilitiesLoading
  };
}