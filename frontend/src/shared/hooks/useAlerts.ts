import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/api/apiService';

const THRESHOLD = 5_000_000; // 5M EGP

// Shape returned by GET /api/alerts/high-value
interface HighValueAlertBff {
  id: number;
  contractNumber: string;
  aggregatedTotalValue: number;
  addendumCount: number;
  projectName: string;
  subcontractorName: string;
  thresholdAmount: number;
}

// Shape expected by AlertCard and the rest of the frontend
export interface HighValueAlert {
  id: string;
  contractNumber: string;
  totalValue: number;
  aggregatedTotalValue: number;
  addendumCount: number;
  thresholdAmount: number;
  projectName: string;
  subcontractorName: string;
  // Legacy fields for backward compatibility
  title: string;
  message: string;
  totalAmount: number;
}

function mapBffAlert(raw: HighValueAlertBff): HighValueAlert {
  return {
    id: String(raw.id),
    contractNumber: raw.contractNumber,
    totalValue: raw.aggregatedTotalValue,
    aggregatedTotalValue: raw.aggregatedTotalValue,
    addendumCount: raw.addendumCount,
    thresholdAmount: raw.thresholdAmount ?? THRESHOLD,
    projectName: raw.projectName,
    subcontractorName: raw.subcontractorName,
    title: `High Value: ${raw.contractNumber}`,
    message: `Aggregated value ${raw.aggregatedTotalValue.toLocaleString()} EGP exceeds ${(raw.thresholdAmount ?? THRESHOLD).toLocaleString()} EGP threshold`,
    totalAmount: raw.aggregatedTotalValue,
  };
}

/**
 * useAlerts — fetches high-value contracts from the BFF.
 *
 * Fires exactly ONE request: GET /api/alerts/high-value
 * The backend queries and aggregates parent + child subcontract values
 * server-side, returning only the contracts >= 5M EGP threshold.
 *
 * staleTime: 120s (matches backend output-cache TTL)
 * No dependency on the heavy subcontracts cache.
 */
export function useAlerts() {
  const { data, isLoading, refetch } = useQuery<HighValueAlertBff[]>({
    queryKey: ['alerts', 'high-value'],
    queryFn: async () => {
      const response = await apiService.get<unknown>('/api/alerts/high-value');
      // BFF returns array directly; apiService wraps in ApiResponse<T>
      const payload = response as { data?: HighValueAlertBff[] };
      return (payload.data ?? response) as HighValueAlertBff[];
    },
    staleTime: 120 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const alerts: HighValueAlert[] = (data ?? []).map(mapBffAlert);

  return {
    alerts,
    count: alerts.length,
    unreadCount: alerts.length,
    isLoading,
    refetch,
  };
}
