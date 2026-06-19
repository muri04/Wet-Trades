import { useQuery, useQueryClient } from "@tanstack/react-query";
import { subcontractorService } from "@/services";
import { SubcontractorFormData } from "@/types/subcontractor";
import {
  useCreateMutation,
  useUpdateMutation,
  useDeleteMutation,
} from "@/hooks/core/useApiMutation";

export function useSubcontractors() {
  const queryClient = useQueryClient();
  const subcontractorsQuery = useQuery({
    queryKey: ["subcontractors"],
    queryFn: () => subcontractorService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: false, // list data comes from /api/app/bootstrap via DataContext
  });

 
  const createMutation = useCreateMutation(
    "subcontractors",
    (data: SubcontractorFormData) => subcontractorService.create(data),
    {
      successMessage: "Subcontractor created successfully",
      showSuccessToast: false,
      showErrorToast: false,
      invalidateQueries: [["subcontractors"]],
      retry: 0,
    }
  );
  const updateMutation = useUpdateMutation(
    'subcontractors',
    async ({ id, ...data }: { id: string } & SubcontractorFormData) => {
      const updated = await subcontractorService.update(id, data);
      // update cache immediately so UI reflects change without refresh
      queryClient.setQueryData(['subcontractors'], (old: any) => {
        if (!old) return old;
        const items = (old.items ?? []).map((p: any) =>
          String(p.id) === String(id) ? { ...p, ...updated } : p
        );
        return { ...old, items };
      });
      // invalidate bootstrap (drives DataContext.subcontractors) and the named cache
      await queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      await queryClient.invalidateQueries({ queryKey: ['subcontractors'] });
      return updated;
    },
    {
      successMessage: "Subcontractor updated successfully",
      onSuccess: () => {
        // optional extra handling
      }
    }
  );

  const deleteMutation = useDeleteMutation(
    'subcontractors',
    ({ id }: { id: string }) => subcontractorService.delete(id),
    { successMessage: "Subcontractor deleted successfully" }
  );

  return {
    subcontractors: subcontractorsQuery.data?.items ?? [],
    count: subcontractorsQuery.data?.count ?? 0,
    isLoading: subcontractorsQuery.isLoading,
    error: subcontractorsQuery.error,
    addSubcontractor: createMutation.mutateAsync,
    updateSubcontractor: (id: string, data: SubcontractorFormData) => updateMutation.mutateAsync({ id, ...data }),
    deleteSubcontractor: (id: string) => deleteMutation.mutateAsync({ id }),
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    refresh: subcontractorsQuery.refetch,
  };
}
