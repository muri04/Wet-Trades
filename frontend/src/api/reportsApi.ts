import { apiService } from '@/api/apiService';
import { PagedResponse } from '@/shared/types/api';
import { normalizeListResponse } from '@/api/utils/responseNormalizer';

// ─── Legacy types (kept for backward compatibility) ────────────────────────

export interface ReportFilters {
  months?: string[];
  quarters?: string[];
  projects?: string[];
  subcontractors?: string[];
  status?: string[];
  startDate?: string;
  endDate?: string;
}

export interface ReportData {
  id: string;
  month: string;
  quarter: string;
  project: string;
  subcontractor: string;
  contract_value: number;
  completed_percentage: number;
  paid_amount: number;
  remaining_amount: number;
  trade: string;
  status: string;
  created_at: string;
}

export interface ReportSummary {
  totalContracts: number;
  totalValue: number;
  totalPaid: number;
  totalRemaining: number;
  averageCompletion: number;
  contractsByStatus: Record<string, number>;
  valueByMonth: Array<{ month: string; value: number }>;
  valueByQuarter: Array<{ quarter: string; value: number }>;
}

// ─── BFF types (single-call report from /api/reports/summary) ─────────────

export interface BffReportFilters {
  month?: string;
  quarter?: string;
  year?: string;
  location?: string;
  trade?: string;
  projectName?: string;
  projectCode?: string;
  facilities?: string;   // comma-separated responsibility names
  page?: number;
  pageSize?: number;
}

export interface BffReportTableRow {
  item: string;
  unit: string;
  totalQuantity: number;
  averageRate: number;
  totalAmount: number;
  wastage: number;
  count: number;
  trade: string;
  projectName: string;
}

export interface BffReportSummary {
  totalSubcontracts: number;
  currentSubcontracts: number;
}

export interface BffReportFilterOptions {
  months: string[];
  quarters: string[];
  years: string[];
  trades: string[];
  locations: string[];
  projectNames: string[];
  projectCodes: string[];
  facilities: string[];
}

export interface BffReportPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface BffReportResponse {
  tableData: BffReportTableRow[];
  summary: BffReportSummary;
  filterOptions: BffReportFilterOptions;
  pagination: BffReportPagination;
}

// ─── API class ─────────────────────────────────────────────────────────────

class ReportsApi {
  private readonly endpoints = {
    reports: '/reports',
    reportData: '/reports/data',
    reportSummary: '/reports/summary',
    reportExport: '/reports/export',
    bffSummary: '/api/reports/summary',
  };

  // ── NEW: single BFF call — table + summary + filter options ──────────────
  async getBffReportSummary(filters: BffReportFilters = {}): Promise<BffReportResponse> {
    const response = await apiService.get<unknown>(
      this.endpoints.bffSummary,
      filters as unknown as object
    );
    const payload = (response as { data?: BffReportResponse });
    return (payload.data ?? response) as BffReportResponse;
  }

  // ── Legacy methods kept for backward compatibility ────────────────────────
  async getReportData(filters: ReportFilters = {}): Promise<{ items: ReportData[]; count: number }> {
    const response = await apiService.get<PagedResponse<ReportData>>(
      this.endpoints.reportData,
      filters as unknown as object
    );
    const normalized = normalizeListResponse<ReportData>(response, {
      context: 'ReportsApi.getReportData',
    });
    return { items: normalized.items, count: normalized.count };
  }

  async getReportSummary(filters: ReportFilters = {}): Promise<ReportSummary> {
    const response = await apiService.get<PagedResponse<ReportSummary>>(
      this.endpoints.reportSummary,
      filters as unknown as object
    );
    const normalized = normalizeListResponse<ReportSummary>(response, {
      context: 'ReportsApi.getReportSummary',
    });
    if (normalized.items.length === 0) {
      throw new Error('No summary data returned');
    }
    return normalized.items[0];
  }

  async exportReport(filters: ReportFilters = {}, format: 'xlsx' | 'pdf' | 'csv' = 'xlsx'): Promise<Blob> {
    const response = await apiService.get(
      `${this.endpoints.reportExport}?format=${format}`,
      filters as unknown as object
    );
    return new Blob([JSON.stringify(response)], { type: 'application/json' });
  }

  async getMonthlyReport(months: string[]): Promise<{ items: ReportData[]; count: number }> {
    return this.getReportData({ months });
  }

  async getQuarterlyReport(quarters: string[]): Promise<{ items: ReportData[]; count: number }> {
    return this.getReportData({ quarters });
  }

  async getMonthlyQuarterlyReport(months: string[], quarters: string[]): Promise<{ items: ReportData[]; count: number }> {
    return this.getReportData({ months, quarters });
  }

  async getAvailableMonths(): Promise<string[]> {
    return [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
  }

  async getAvailableQuarters(): Promise<string[]> {
    return ['Q1', 'Q2', 'Q3', 'Q4'];
  }

  async getAvailableYears(): Promise<number[]> {
    const currentYear = new Date().getFullYear();
    return [currentYear - 2, currentYear - 1, currentYear];
  }
}

export const reportsApi = new ReportsApi();
