import { useQuery, useQueryClient } from '@tanstack/react-query';
import { bootstrapApi, type BootstrapData } from '@/api/bootstrapApi';

export const BOOTSTRAP_QUERY_KEY = ['bootstrap'] as const;

/**
 * useBootstrap — fetches all reference data in ONE network request via
 * GET /api/app/bootstrap and populates the individual entity caches so
 * that all existing hooks (useTrades, useProjects, useResponsibilities, …)
 * continue to work without any modification.
 *
 * Request count: 1 (replaces 5 individual GET calls from the old DataContext)
 * Cache: staleTime 5 minutes, gcTime 30 minutes
 */
export function useBootstrap() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: BOOTSTRAP_QUERY_KEY,
    queryFn: async (): Promise<BootstrapData> => {
      const data = await bootstrapApi.getBootstrap();

      // Populate individual entity caches so existing hooks read from them.
      // All hooks use React Query with these exact queryKeys — they will
      // find the data already cached and will NOT make additional requests.
      queryClient.setQueryData(
        ['projects'],
        {
          items: data.projects.map(p => ({
            id: String(p.id),
            name: p.name,
            code: p.code,
            location: p.location,
          })),
          count: data.projects.length,
        }
      );

      queryClient.setQueryData(
        ['subcontractors'],
        {
          items: data.subcontractors.map(s => ({
            id: String(s.id),
            companyName: s.companyName,
            status: s.status,
            representativeName: s.representativeName ?? '',
            commercialRegistration: s.commercialRegistration ?? '',
            taxCardNo: s.taxCardNo ?? '',
            email: s.email ?? '',
            phone: s.phone ?? '',
            secondaryphone: s.secondaryPhone ?? '',
            registrationDate: '',
          })),
          count: data.subcontractors.length,
        }
      );

      queryClient.setQueryData(
        ['trades'],
        {
          items: data.trades.map(t => ({
            id: String(t.id),
            name: t.name,
            category: t.category,
            description: t.description ?? '',
          })),
          count: data.trades.length,
        }
      );

      queryClient.setQueryData(
        ['tradeItems'],
        {
          items: data.tradeItems.map(ti => ({
            id: String(ti.id),
            tradeId: ti.tradeId != null ? String(ti.tradeId) : '',
            name: ti.name,
            unit: ti.unit ?? '',
            description: ti.description ?? '',
          })),
          count: data.tradeItems.length,
        }
      );

      queryClient.setQueryData(
        ['responsibilities'],
        {
          items: data.responsibilities.map(r => ({
            id: String(r.id),
            name: r.name,
            category: r.category ?? '',
            description: r.description ?? '',
            createdAt: '',
            updatedAt: '',
          })),
          count: data.responsibilities.length,
        }
      );

      return data;
    },
    staleTime: 5 * 60 * 1000,   // 5 minutes — matches individual hook staleTime
    gcTime:   30 * 60 * 1000,   // 30 minutes in cache
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
