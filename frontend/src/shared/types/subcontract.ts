// ============= Core Subcontract Types =============
// These types match the Backend C# models

export interface Subcontract {
  id: string;
  contractNumber: string;
  projectId: string;
  subcontractorId: string;
  status: 'draft' | 'pending' | 'active' | 'completed' | 'cancelled';
  totalValue: number;
  startDate: string;
  endDate: string;
  dateOfIssuing?: string;
  description?: string;
  pdfUrl?: string;
  contractType: 'subcontract' | 'ADD';
  addendumNumber?: string;
  parentSubcontractId?: string;
  createdAt: string;
  updatedAt: string;
  // Populated from joins
  tradeItems?: TradeItem[];
  responsibilities?: string[];
  childSubcontracts?: Subcontract[];
}

// Trade item in subcontract context (for display in forms/tables)
export interface TradeItem {
  id: string;           // UI key for React reconciliation (can include timestamp suffix)
  tradeItemId: string;  // Actual TradeItem table ID (for API payloads)
  trade: string;
  item: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
  wastagePercentage?: number;
}

// Database SubcontractTradeItem (matches Backend model)
export interface SubcontractTradeItemDB {
  id: string;
  subcontractId: string;
  tradeItemId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  wastagePercentage?: number;
  createdAt: string;
  updatedAt: string;
}

// Database SubcontractResponsibility (matches Backend model)
export interface SubcontractResponsibilityDB {
  id: string;
  subcontractId: string;
  responsibilityId: string;
  createdAt: string;
}

// ============= Request Types for API =============

export interface CreateSubcontractRequest {
  contractNumber: string;
  projectId: string | number;
  subcontractorId: string | number;
  status?: string;
  totalValue: number;
  startDate: string;
  endDate: string;
  dateOfIssuing?: string;
  description?: string;
  pdfUrl?: string;
  contractType?: string;
  addendumNumber?: string;
  parentSubcontractId?: string | number;
  subcontractTradeItems?: Array<{
    tradeItemId: string | number;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    wastagePercentage?: number;
  }>;
  subcontractResponsibilities?: Array<{
    responsibilityId: string | number;
  }>;
}

export interface UpdateSubcontractRequest extends Partial<CreateSubcontractRequest> {}

// ============= Form Data Types =============

export interface FormData {
  projectId: string;
  subcontractorId: string;
  tradeItems: TradeItem[];
  responsibilities: string[];
  pdfFile: File | null;
  pdfUrl?: string;
  dateOfIssuing?: string;
  contractType?: 'subcontract' | 'ADD';
  addendumNumber?: string;
  parentSubcontractId?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface SubcontractFormData {
  projectId: string;
  subcontractorId: string;
  tradeItems: TradeItem[];
  responsibilities: string[];
  pdfFile: File | null;
  dateOfIssuing?: string;
}

// ============= UI Helper Types =============

export interface SubcontractStepperProps {
  onClose: () => void;
  onSave: (data: any) => void;
}
