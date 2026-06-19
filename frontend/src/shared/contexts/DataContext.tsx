import React, { createContext, useContext, useMemo } from 'react';

import { DataContextType } from '@/types/dataContext';
import { useBootstrapContext } from './BootstrapContext';
import { useSubcontracts } from '@/hooks/useSubcontracts';

// ── Mutation-only hooks (no fetch) ────────────────────────────────────────────
// These hooks have their list queries disabled. They only expose mutation
// functions (add/update/delete). The list data comes exclusively from the
// bootstrap cache — eliminating 5 extra network requests on every page load.
import { useProjects }       from '@/hooks/useProjects';
import { useSubcontractors } from '@/hooks/useSubcontractors';
import { useTrades }         from '@/hooks/useTrades';
import { useTradeItems }     from '@/hooks/useTradeItems';
import { useResponsibilities } from '@/hooks/useResponsibilities';

const DataContext = createContext<DataContextType | undefined>(undefined);

/**
 * DataContextBridge — reads list data from the BootstrapContext (single BFF
 * call) and mutation functions from lightweight hooks (list query disabled).
 *
 * Before: 5 separate API calls (projects, subcontractors, trades, tradeItems,
 *         responsibilities) fired on every page load.
 * After:  0 extra calls — all list data comes from /api/app/bootstrap which
 *         the BootstrapProvider already fetched.
 */
function DataContextBridge({ children }: { children: React.ReactNode }) {
  const { data: bootstrap, isLoading: bootstrapLoading } = useBootstrapContext();


  // ── Bootstrap-derived lists (raw, for passing to useSubcontracts for name→ID lookup) ──
  const bootstrapTrades = useMemo(() => (bootstrap?.trades ?? []).map((t: any) => ({
    id: String(t.id), name: t.name, category: t.category, description: t.description ?? '',
  })), [bootstrap?.trades]);

  const bootstrapTradeItems = useMemo(() => (bootstrap?.tradeItems ?? []).map((ti: any) => ({
    id: String(ti.id),
    tradeId: ti.tradeId != null ? String(ti.tradeId) : '',
    name: ti.name,
    unit: ti.unit ?? '',
    description: ti.description ?? '',
  })), [bootstrap?.tradeItems]);

  const bootstrapResponsibilities = useMemo(() => (bootstrap?.responsibilities ?? []).map((r: any) => ({
    id: String(r.id), name: r.name,
    category: r.category ?? '', description: r.description ?? '',
    createdAt: '', updatedAt: '',
  })), [bootstrap?.responsibilities]);

  const bootstrapProjects = useMemo(() => (bootstrap?.projects ?? []).map((p: any) => ({
    id: String(p.id), name: p.name, code: p.code, location: p.location,
  })), [bootstrap?.projects]);

  const bootstrapSubcontractors = useMemo(() => (bootstrap?.subcontractors ?? []).map((s: any) => ({
    id: String(s.id), companyName: s.companyName, status: s.status,
    representativeName: s.representativeName ?? '', commercialRegistration: s.commercialRegistration ?? '',
    taxCardNo: s.taxCardNo ?? '', email: s.email ?? '', phone: s.phone ?? '',
    secondaryphone: s.secondaryPhone ?? '', registrationDate: '',
  })), [bootstrap?.subcontractors]);

  // ── Mutations only — each hook's list query is disabled ───────────────────
  const { addProject, updateProject, deleteProject }             = useProjects();
  const { addSubcontractor, updateSubcontractor, deleteSubcontractor } = useSubcontractors();
  const { addTrade, updateTrade, deleteTrade, bulkDeleteTrades } = useTrades();
  const { addTradeItem, updateTradeItem, deleteTradeItem, bulkDeleteTradeItems } = useTradeItems();
  const { addResponsibility, updateResponsibility, deleteResponsibility } = useResponsibilities();

  // ── Subcontracts — passes bootstrap lists so name→ID lookups work in mutations ─
  const {
    subcontracts,
    addSubcontract,
    updateSubcontract,
    deleteSubcontract,
    deleteManySubcontracts,
    isLoading: subcontractsLoading,
    isHeavyLoading,
    triggerHeavyLoad,
  } = useSubcontracts(
    bootstrapTrades,
    bootstrapTradeItems,
    bootstrapResponsibilities,
    bootstrapProjects,
    bootstrapSubcontractors
  );

  // ── Lists from bootstrap — reuse the already-computed bootstrap variables ────
  // (These were already computed above and passed to useSubcontracts)
  const projects         = bootstrapProjects;
  const subcontractors   = bootstrapSubcontractors;
  const trades           = bootstrapTrades;
  const tradeItems       = bootstrapTradeItems;
  const responsibilities = bootstrapResponsibilities;


  const isLoading = bootstrapLoading || subcontractsLoading;

  const value = useMemo<DataContextType>(() => ({
    projects,
    addProject,
    updateProject,
    deleteProject,

    subcontractors,
    addSubcontractor,
    updateSubcontractor,
    deleteSubcontractor,

    trades,
    addTrade,
    updateTrade,
    deleteTrade,
    bulkDeleteTrades,

    tradeItems,
    addTradeItem,
    updateTradeItem,
    deleteTradeItem,
    bulkDeleteTradeItems,

    responsibilities,
    addResponsibility,
    updateResponsibility,
    deleteResponsibility,

    subcontracts,
    addSubcontract,
    updateSubcontract,
    deleteSubcontract,
    deleteManySubcontracts,
    triggerHeavyLoad,

    isLoading,
    isHeavyLoading,
  }), [
    projects, subcontractors, trades, tradeItems, responsibilities, subcontracts,
    addProject, updateProject, deleteProject,
    addSubcontractor, updateSubcontractor, deleteSubcontractor,
    addTrade, updateTrade, deleteTrade, bulkDeleteTrades,
    addTradeItem, updateTradeItem, deleteTradeItem, bulkDeleteTradeItems,
    addResponsibility, updateResponsibility, deleteResponsibility,
    addSubcontract, updateSubcontract, deleteSubcontract, deleteManySubcontracts,
    triggerHeavyLoad, isLoading, isHeavyLoading,
  ]);

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

/**
 * DataProvider — flat wrapper that no longer nests 5 fetching context providers.
 * The individual ProjectProvider, SubcontractorProvider, etc. are removed.
 * Bootstrap is fetched once by the parent BootstrapProvider.
 */
export function DataProvider({ children }: { children: React.ReactNode }) {
  return (
    <DataContextBridge>
      {children}
    </DataContextBridge>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
