import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { subcontractService } from '@/services';
import { Subcontract } from '@/types/subcontract';
import { useToast } from '@/hooks/use-toast';
import { mapSubcontractToFrontend } from '@/utils/subcontract';
import {
  createSubcontractWithTradeItems,
  updateSubcontractWithTradeItems,
  deleteSubcontractWithTradeItems,
  deleteManySubcontractsWithTradeItems
} from '@/services/subcontract';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';

export function useSubcontracts(
  trades: any[] = [],
  tradeItems: any[] = [],
  responsibilities: any[] = [],
  projects: any[] = [],
  subcontractors: any[] = []
) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ─── Level A: Lightweight list (basic fields only, fast) ───────────────
  // Uses getAll() which returns plain subcontract rows with no nested relations.
  // This drives the Dashboard, RecentActivity, QuickInsights, and MetricsCards.
  const { data: lightData, isLoading: lightLoading } = useQuery({
    queryKey: ['subcontracts-light'],
    queryFn: () => subcontractService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  // ─── Level B: Enriched list (with trade items & responsibilities) ───────
  // LAZY — starts disabled. Only fires when `triggerHeavyLoad()` is called.
  // Called explicitly by the Subcontracts CRUD page on mount.
  // Dashboard and Reports do NOT trigger this.
  const {
    data: heavyData,
    refetch: refetchHeavy,
    isLoading: heavyLoading,
  } = useQuery({
    queryKey: ['subcontracts'],
    queryFn: () => subcontractService.getWithTradeItems(),
    enabled: false, // ← LAZY: must be triggered explicitly
    staleTime: 5 * 60 * 1000,
  });

  /**
   * Call this from the Subcontracts page or any feature that needs
   * full trade-item / responsibility detail. Safe to call multiple times —
   * React Query deduplicates and serves from cache if still fresh.
   */
  const triggerHeavyLoad = useCallback(() => {
    refetchHeavy();
  }, [refetchHeavy]);

  // ── Merge: heavy data takes precedence when available ──────────────────
  // Heavy items have subcontractTradeItems + responsibilities populated.
  // Light items have only basic columns (no trade items).
  const activeItems: any[] = heavyData?.items?.length
    ? heavyData.items
    : lightData?.items ?? [];

  const subcontracts = useMemo(
    () => activeItems.map(mapSubcontractToFrontend),
    [activeItems]
  );

  // ── Invalidate both cache levels after any mutation ─────────────────────
  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['subcontracts-light'] }),
      queryClient.invalidateQueries({ queryKey: ['bootstrap'] }),
      // Alerts depend on subcontract totals — a new/updated subcontract
      // can push values over the 5M threshold, so re-check immediately.
      queryClient.invalidateQueries({ queryKey: ['alerts', 'high-value'] }),
    ]);
    // If the heavy enriched query is already in cache (Subcontracts page is open),
    // refetch it immediately so the table updates without a page refresh.
    // If heavyData is undefined (user is on Dashboard / another page), skip —
    // this preserves the lazy-load pattern and avoids unnecessary requests.
    if (heavyData) {
      await refetchHeavy();
    }
  };


  const addSubcontract = async (data: Partial<Subcontract>) => {
    const result = await createSubcontractWithTradeItems(
      data, trades, tradeItems, toast, responsibilities, subcontracts, projects
    );
    await invalidateAll();
    toast({ title: 'Success', description: 'Subcontract created successfully' });
    return result;
  };

  const updateSubcontract = async (id: string, data: Partial<Subcontract>) => {
    try {
      await updateSubcontractWithTradeItems(id, data, trades, tradeItems, responsibilities);
      await invalidateAll();
      toast({ title: 'Success', description: 'Subcontract updated successfully' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update subcontract', variant: 'destructive' });
      throw error;
    }
  };

  const deleteSubcontract = async (id: string) => {
    try {
      await deleteSubcontractWithTradeItems(id);
      await invalidateAll();
      toast({ title: 'Success', description: 'Subcontract deleted successfully' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete subcontract', variant: 'destructive' });
      throw error;
    }
  };

  const deleteManySubcontracts = async (ids: string[]) => {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Multiple Subcontracts',
      message: `Are you sure you want to delete ${ids.length} subcontracts? This action cannot be undone!`,
    });
    if (!confirmed) return;

    try {
      await deleteManySubcontractsWithTradeItems(ids);
      await invalidateAll();
      toast({ title: 'Deleted', description: 'Subcontracts deleted successfully' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete selected subcontracts', variant: 'destructive' });
      throw error;
    }
  };

  return {
    subcontracts,
    count: lightData?.count ?? subcontracts.length,
    addSubcontract,
    updateSubcontract,
    deleteSubcontract,
    deleteManySubcontracts,
    isLoading: lightLoading,
    isHeavyLoading: heavyLoading,
    triggerHeavyLoad,
  };
}
