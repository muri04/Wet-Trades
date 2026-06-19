
export interface ReportFilters {
  months: string[];
  quarter: string;
  year: string;
  location: string;
  trades: string;
  projectName: string;
  projectCode: string;
  presentData: string;
  projectFilterType: 'name' | 'code';
  facilities: string[];
}

export interface SubcontractWithDetails {
  id: string;
  contractNumber: string;
  totalValue: number;
  status: string;
  projectId: string;
  subcontractorId: string;
  dateOfIssuing: string;
  projects: {
    name: string;
    code: string;
    location: string;
  };
  subcontractors: {
    companyName: string;
  };
  subcontractTradeItems: Array<{
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    wastagePercentage: number;
    tradeItemId: string;
    tradeItems: {
      name: string;
      unit: string;
      tradeId: string;
      trades: {
        name: string;
        category: string;
      };
    };
  }>;
  subcontractResponsibilities: Array<{
    responsibilityId: string;
    responsibilities: {
      name: string;
    };
  }>;
}

export interface ReportTableData {
  item: string;
  averageRate: number;
  totalAmount: number;
  totalQuantity: number;
  wastage: number;
  unit: string;
  count: number;
}

export interface ReportData {
  totalSubcontracts: number;
  currentSubcontracts: number;
  filters: ReportFilters;
  tableData: ReportTableData[];
}

export interface FilterOptions {
  months: string[];
  quarters: string[];
  years: string[];
  locations: string[];
  trades: string[];
  projectNames: string[];
  projectCodes: string[];
  presentDataOptions: string[];
  facilities: string[];
}
