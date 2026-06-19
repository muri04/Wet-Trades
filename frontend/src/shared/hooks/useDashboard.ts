import { useQuery } from '@tanstack/react-query';
import { dashboardApi, type DashboardData } from '@/api/dashboardApi';

export const DASHBOARD_QUERY_KEY = (months: number) => ['dashboard', 'initial', months] as const;

/**
 * useDashboard — fetches pre-aggregated dashboard data in ONE network request
 * via GET /api/dashboard/initial.
 *
 * Returns: KPIs, high-value alerts, monthly trend series, top projects, top subcontractors.
 *
 * Replaces the inline useMemo aggregations in Dashboard.tsx that previously
 * required the full subcontracts dataset to be loaded first.
 *
 * Cache: staleTime 60 seconds (matches backend output cache TTL)
 */
export function useDashboard(months = 6) {
  return useQuery<DashboardData>({
    queryKey: DASHBOARD_QUERY_KEY(months),
    queryFn: () => dashboardApi.getDashboardInitial(months),
    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
