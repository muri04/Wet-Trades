import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { ReportFilters, ReportData, FilterOptions } from '@/types/report';
import { reportsApi, BffReportFilters } from '@/api/reportsApi';
import { usePersistentFormState } from '@/hooks/persistent-form';

const initialFilters: ReportFilters = {
  months: [],
  quarter: 'all',
  year: 'all',
  location: 'all',
  trades: 'all',
  projectName: 'all',
  projectCode: 'all',
  presentData: 'by-project',
  projectFilterType: 'name',
  facilities: [],
};

function mapFiltersToBff(filters: ReportFilters): BffReportFilters {
  const bff: BffReportFilters = {};

  if (filters.months.length > 0) {
    bff.month = filters.months.join(',');
  }
  if (filters.quarter !== 'all' && filters.quarter !== 'All') {
    bff.quarter = filters.quarter;
  }
  if (filters.year !== 'all' && filters.year !== 'All') {
    bff.year = filters.year;
  }
  if (filters.location !== 'all' && filters.location !== 'All') {
    bff.location = filters.location;
  }
  if (filters.trades !== 'all' && filters.trades !== 'All') {
    bff.trade = filters.trades;
  }
  if (filters.projectName !== 'all' && filters.projectName !== 'All') {
    bff.projectName = filters.projectName;
  }
  if (filters.projectCode !== 'all' && filters.projectCode !== 'All') {
    bff.projectCode = filters.projectCode;
  }
  if (filters.facilities.length > 0) {
    bff.facilities = filters.facilities.join(',');
  }
  // Fetch all rows so client-side presentData grouping works
  bff.pageSize = 1000;

  return bff;
}

/**
 * useReportData — Screen-level orchestrator for the Reports page.
 *
 * Fires exactly ONE network request: GET /api/reports/summary
 * with filter params. All aggregation is done server-side.
 *
 * staleTime: 30 s (matches backend output-cache TTL)
 * Filter changes produce a new query key → automatic re-fetch of aggregated data.
 */
export function useReportData() {
  const {
    formValues: filters,
    handleChange,
    resetForm: resetFilters,
  } = usePersistentFormState<ReportFilters>(initialFilters, {
    customKey: 'report-filters',
    syncWithUrl: true,
    expirationHours: 24,
    debounceMs: 100,
  });

  const bffFilters = useMemo(() => mapFiltersToBff(filters), [filters]);

  const {
    data: bffData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['reports', 'summary', bffFilters],
    queryFn: () => reportsApi.getBffReportSummary(bffFilters),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Map BFF response → ReportData shape consumed by Report.tsx
  const reportData = useMemo((): ReportData => ({
    totalSubcontracts: bffData?.summary.totalSubcontracts ?? 0,
    currentSubcontracts: bffData?.summary.currentSubcontracts ?? 0,
    filters,
    tableData: (bffData?.tableData ?? []).map(row => ({
      item: row.item,
      unit: row.unit,
      averageRate: row.averageRate,
      totalAmount: row.totalAmount,
      totalQuantity: row.totalQuantity,
      wastage: row.wastage,
      count: row.count,
    })),
  }), [bffData, filters]);

  // Map BFF filter options → FilterOptions shape consumed by Report.tsx
  // NOTE: The BFF already prepends 'all' to years/trades/locations/projectNames/
  // projectCodes/facilities, and includes 'all' in quarters. Do NOT prepend again here.
  const filterOptions = useMemo((): FilterOptions => ({
    months: ['All', ...(bffData?.filterOptions.months ?? [])],
    quarters: bffData?.filterOptions.quarters ?? ['all', 'Q1', 'Q2', 'Q3', 'Q4'],
    years: bffData?.filterOptions.years ?? ['all'],
    locations: bffData?.filterOptions.locations ?? ['all'],
    trades: bffData?.filterOptions.trades ?? ['all'],
    projectNames: bffData?.filterOptions.projectNames ?? ['all'],
    projectCodes: bffData?.filterOptions.projectCodes ?? ['all'],
    facilities: bffData?.filterOptions.facilities ?? ['All'],
    presentDataOptions: ['By Project', 'By Trade'],
  }), [bffData]);

  const updateFilter = (key: keyof ReportFilters, value: string | string[]) => {
    if (key === 'projectFilterType') {
      if (value === 'name') handleChange('projectCode', 'all');
      else if (value === 'code') handleChange('projectName', 'all');
    }
    if (key === 'projectName' && value !== 'all' && value !== 'All') {
      handleChange('projectFilterType', 'name');
      handleChange('projectCode', 'all');
    }
    if (key === 'projectCode' && value !== 'all' && value !== 'All') {
      handleChange('projectFilterType', 'code');
      handleChange('projectName', 'all');
    }
    if (key === 'months' && Array.isArray(value) && value.length > 0) {
      handleChange('quarter', 'all');
    }
    if (key === 'quarter' && value !== 'all' && value !== 'All') {
      handleChange('months', []);
    }
    handleChange(key, value);
  };

  return {
    reportData,
    filterOptions,
    updateFilter,
    resetFilters,
    isLoading,
    refetch,
    // filteredSubcontracts is no longer needed — graphs consume tableData
    // Kept as empty array for backward compatibility with any stale imports
    filteredSubcontracts: [] as any[],
    // Expose raw BFF table rows for ProjectComparisonChart
    bffTableRows: bffData?.tableData ?? [],
  };
}
