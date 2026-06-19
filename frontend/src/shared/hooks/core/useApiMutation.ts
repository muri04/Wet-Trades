// Enhanced useMutation hook with better error handling and cache invalidation

import { useMutation, useQueryClient, UseMutationOptions } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { AsyncState } from '@/types/common';

export interface UseApiMutationOptions<TData, TError, TVariables>
  extends Omit<UseMutationOptions<TData, TError, TVariables>, 'mutationFn'> {
  // Custom options
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  successMessage?: string;
  errorMessage?: string;
  invalidateQueries?: readonly unknown[][] | 'auto' | ((data: TData, variables: TVariables) => readonly unknown[][]);
  updateCache?: (data: TData, variables: TVariables) => void;
}

export interface UseApiMutationResult<TData, TError, TVariables> {
  // Core mutation result properties
  data: TData | undefined;
  error: TError | null;
  isPending: boolean;
  mutateAsync: (variables: TVariables) => Promise<TData>;
  mutate: (variables: TVariables) => void;
  
  // Additional utilities
  asyncState: AsyncState<TData, TError>;
  clearError: () => void;
}

/**
 * Enhanced useMutation hook with better defaults and error handling
 */
export function useApiMutation<TData = any, TError = Error, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseApiMutationOptions<TData, TError, TVariables> = {}
): UseApiMutationResult<TData, TError, TVariables> {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    showSuccessToast = false,
    showErrorToast = true,
    successMessage = 'Operation completed successfully',
    errorMessage = 'An error occurred',
    invalidateQueries = 'auto',
    updateCache,
    onSuccess,
    onError,
    onMutate,
    ...mutationOptions
  } = options;

  const queryResult = useMutation({
    mutationFn,
    onMutate: onMutate,
    onSuccess: (data: TData, variables: TVariables, context: any) => {
      // Show success toast
      if (showSuccessToast) {
        toast({
          title: 'Success',
          description: successMessage,
          variant: 'default',
        });
      }

      // Update cache
      if (updateCache) {
        updateCache(data, variables);
      }

      // Invalidate queries
      handleQueryInvalidation(data, variables, invalidateQueries, queryClient);

      // Call custom onSuccess
      onSuccess?.(data, variables, context, undefined);
    },
    onError: (error: TError, variables: TVariables, context: any) => {
      // Show error toast
      if (showErrorToast) {
        toast({
          title: 'Error',
          description: getErrorMessage(error) || errorMessage,
          variant: 'destructive',
        });
      }

      // Call custom onError  
      onError?.(error, variables, context, undefined);
    },
    ...mutationOptions,
  });

  // Create async state object
  const asyncState: AsyncState<TData, TError> = {
    data: queryResult.data ?? null,
    error: queryResult.error,
    loading: queryResult.isPending,
    status: queryResult.isPending ? 'loading' : queryResult.error ? 'error' : queryResult.data ? 'success' : 'idle',
  };

  return {
    data: queryResult.data,
    error: queryResult.error,
    isPending: queryResult.isPending,
    mutateAsync: queryResult.mutateAsync,
    mutate: queryResult.mutate,
    asyncState,
    clearError: queryResult.reset,
  };
}

/**
 * Hook for create mutations
 */
export function useCreateMutation<TData = any, TVariables = any>(
  entityType: string,
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseApiMutationOptions<TData, Error, TVariables> = {}
) {
  return useApiMutation(mutationFn, {
    successMessage: `${entityType} created successfully`,
    invalidateQueries: getEntityInvalidationKeys(entityType),
    ...options,
  });
}

/**
 * Hook for update mutations
 */
export function useUpdateMutation<TData = any, TVariables = { id: string; [key: string]: any }>(
  entityType: string,
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseApiMutationOptions<TData, Error, TVariables> = {}
) {
  return useApiMutation(mutationFn, {
    successMessage: `${entityType} updated successfully`,
    invalidateQueries: getEntityInvalidationKeys(entityType),
    ...options,
  });
}

/**
 * Hook for delete mutations
 */
export function useDeleteMutation<TVariables = { id: string }>(
  entityType: string,
  mutationFn: (variables: TVariables) => Promise<any>,
  options: UseApiMutationOptions<any, Error, TVariables> = {}
) {
  return useApiMutation(mutationFn, {
    successMessage: `${entityType} deleted successfully`,
    invalidateQueries: getEntityInvalidationKeys(entityType),
    ...options,
  });
}

function getEntityInvalidationKeys(entityType: string): readonly unknown[][] {
  const keys: unknown[][] = [[entityType]];

  if (['projects', 'subcontractors', 'trades', 'trade-items', 'tradeItems', 'responsibilities'].includes(entityType)) {
    keys.unshift(['bootstrap']);
  }

  if (entityType === 'subcontracts') {
    keys.push(['subcontracts-light'], ['alerts', 'high-value'], ['dashboard']);
  }

  if (entityType === 'tradeItems') {
    keys.push(['trade-items']);
  }

  return keys;
}
async function handleQueryInvalidation<TData, TVariables>(
  data: TData,
  variables: TVariables,
  invalidateQueries: UseApiMutationOptions<TData, Error, TVariables>['invalidateQueries'],
  queryClient: any
) {
  if (!invalidateQueries) return;

  let queriesToInvalidate: readonly unknown[][];

  if (invalidateQueries === 'auto') {
    queriesToInvalidate = [['bootstrap']];
  } else if (typeof invalidateQueries === 'function') {
    const computed = invalidateQueries(data, variables);
    // Always ensure bootstrap is invalidated (DataContext reads from bootstrap cache)
    const hasBootstrap = computed.some(k => Array.isArray(k) && k[0] === 'bootstrap');
    queriesToInvalidate = hasBootstrap ? computed : [['bootstrap'], ...computed];
  } else {
    // Always ensure bootstrap is invalidated even when caller provides a custom list
    const hasBootstrap = invalidateQueries.some(k => Array.isArray(k) && k[0] === 'bootstrap');
    queriesToInvalidate = hasBootstrap ? invalidateQueries : [['bootstrap'], ...invalidateQueries];
  }

  // Invalidate each query
  for (const queryKey of queriesToInvalidate) {
    await queryClient.invalidateQueries({ queryKey });
  }
}


/**
 * Extract error message from error object
 */
function getErrorMessage(error: any): string | undefined {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.userMessage) return error.userMessage;
  if (error?.response?.data?.message) return error.response.data.message;
  return undefined;
}

export default useApiMutation;
