import { useMemo } from 'react';
import { useSubcontractHelpers } from './useSubcontractHelpers';

export function useSubcontractFiltering(subcontracts: any[], reportFilters?: any) {
  const { projectMap } = useSubcontractHelpers();

  const filteredSubcontracts = useMemo(() => {
    if (!reportFilters) return subcontracts;

    const {
      month, year, location, projectName, projectCode, facilities, trades
    } = reportFilters;

    return subcontracts.filter(sc => {
      // ── Date filters ───────────────────────────────────────────────────────
      const date = sc.dateOfIssuing || sc.date_of_issuing
        ? new Date(sc.dateOfIssuing || sc.date_of_issuing)
        : null;

      if (month && month !== 'all' && month !== 'All') {
        const monthNames = ['January','February','March','April','May','June',
                           'July','August','September','October','November','December'];
        const idx = monthNames.findIndex(m => m.toLowerCase() === month.toLowerCase());
        if (!date || date.getMonth() !== idx) return false;
      }

      if (year && year !== 'all' && year !== 'All') {
        if (!date || date.getFullYear().toString() !== year) return false;
      }

      // ── Project filters ────────────────────────────────────────────────────
      const projectId = String(sc.project || sc.project_id || sc.projectId || '');
      const project = projectMap.get(projectId);  // O(1) lookup

      if (location && location !== 'all' && location !== 'All') {
        if (!project || project.location !== location) return false;
      }
      if (projectName && projectName !== 'all' && projectName !== 'All') {
        if (!project || project.name !== projectName) return false;
      }
      if (projectCode && projectCode !== 'all' && projectCode !== 'All') {
        if (!project || project.code !== projectCode) return false;
      }

      // ── Facilities (responsibilities) filter ───────────────────────────────
      if (facilities && facilities.length > 0) {
        const responsibilityNames = (
          sc.responsibilities ||
          sc.subcontract_responsibilities ||
          []
        ).map((r: any) =>
          typeof r === 'string' ? r
            : r?.name || r?.responsibilities?.name || r?.responsibility || ''
        ).filter(Boolean);

        if (!facilities.every((f: string) => responsibilityNames.includes(f))) return false;
      }

      // ── Trade filter ───────────────────────────────────────────────────────
      if (trades && trades !== 'all' && trades !== 'All') {
        const tradeItems = sc.tradeItems || sc.subcontract_trade_items || [];
        if (!tradeItems.length) return false;

        const hasMatchingTrade = tradeItems.some((item: any) => {
          const tradeName =
            item.trade ||
            item.trade_items?.trades?.name ||
            item.tradeItem?.trade?.name;
          return tradeName?.toLowerCase().includes(trades.toLowerCase());
        });
        if (!hasMatchingTrade) return false;
      }

      return true;
    });
  }, [subcontracts, reportFilters, projectMap]);

  return filteredSubcontracts;
}
