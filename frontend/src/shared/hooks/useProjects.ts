import { useQuery, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services';
import { ProjectFormData } from '@/types/project';
import { useCreateMutation, useUpdateMutation, useDeleteMutation } from '@/hooks/core/useApiMutation';


export function useProjects() {
  const queryClient = useQueryClient();
  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // list data comes from /api/app/bootstrap via DataContext
  });

  const createMutation = useCreateMutation(
    'projects',
    (data: ProjectFormData) => projectService.create(data),
    { successMessage: "Project created successfully" }
  );

  const updateMutation = useUpdateMutation(
    'projects',
    async ({ id, ...data }: { id: string } & ProjectFormData) => {
      const updated = await projectService.update(id, data);
      // update cache immediately so UI reflects change without refresh
      queryClient.setQueryData(['projects'], (old: any) => {
        if (!old) return old;
        const items = (old.items ?? []).map((p: any) =>
          String(p.id) === String(id) ? { ...p, ...updated } : p
        );
        return { ...old, items };
      });
      // invalidate bootstrap (drives DataContext.projects) and the named cache
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      return updated;
    },
    {
      successMessage: "Project updated successfully",
      onSuccess: () => {
        // optional extra handling
      }
    }
  );

  const deleteMutation = useDeleteMutation(
    'projects',
    ({ id }: { id: string }) => projectService.delete(id),
    { successMessage: "Project deleted successfully" }
  );

  return {
    projects: projectsQuery.data?.items ?? [],
    count: projectsQuery.data?.count ?? 0,
    isLoading: projectsQuery.isLoading,
    error: projectsQuery.error,
    addProject: createMutation.mutateAsync,
    updateProject: (id: string, data: ProjectFormData) => updateMutation.mutateAsync({ id, ...data }),
    deleteProject: (id: string) => deleteMutation.mutateAsync({ id }),
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    refresh: projectsQuery.refetch,
  };
}
