import { apiService } from '@/api/apiService';

// ─── Dashboard BFF types ────────────────────────────────────────────────────

export interface DashboardKpis {
  totalSubcontracts: number;
  totalContractValue: number;
  activeProjects: number;
  highValueAlerts: number;
  totalSubcontractors: number;
  totalTrades: number;
  totalTradeItems: number;
  totalResponsibilities: number;
  activeSubcontracts: number;
  pendingSubcontracts: number;
  completedSubcontracts: number;
  activeSubcontractors: number;
  inactiveSubcontractors: number;
}

export interface HighValueAlert {
  id: number;
  contractNumber: string;
  aggregatedTotalValue: number;
  addendumCount: number;
  projectName: string;
  subcontractorName: string;
  thresholdAmount: number;
}

// Alias used by DashboardAlerts component
export type DashboardAlert = HighValueAlert & {
  totalValue: number; // mapped from aggregatedTotalValue
};

export interface MonthlyPoint {
  month: string;
  contracts: number;
  value: number;
}

export interface TopProject {
  name: string;
  value: number;
  count: number;
}

export interface TopSubcontractor {
  companyName: string;
  value: number;
  count: number;
}

export interface RecentActivityItem {
  id: number;
  type: string;
  title: string;
  description: string;
  entityName: string;
  timestamp: string;
  status?: string;
  route: string;
}

export interface ProjectInsight {
  id: number;
  name: string;
  progress: number;
  status: 'on-track' | 'at-risk' | 'delayed';
  subcontractsCount: number;
  totalValue: number;
}

export interface DashboardData {
  kpis: DashboardKpis;
  highValueAlerts: HighValueAlert[];
  monthlySeries: MonthlyPoint[];
  topProjects: TopProject[];
  topSubcontractors: TopSubcontractor[];
  recentActivity: RecentActivityItem[];
  projectInsights: ProjectInsight[];
  generatedAt: string;
}

// ─── API client ─────────────────────────────────────────────────────────────

class DashboardApi {
  async getDashboardInitial(months = 6): Promise<DashboardData> {
    const response = await apiService.get<unknown>(
      `/api/dashboard/initial?months=${months}`
    );
    const payload = response as { data?: DashboardData };
    return (payload.data ?? response) as DashboardData;
  }
}

export const dashboardApi = new DashboardApi();
