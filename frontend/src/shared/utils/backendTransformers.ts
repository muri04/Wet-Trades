/**
 * Utility functions to transform data between Backend (C# with int IDs) 
 * and Frontend (TypeScript with string IDs)
 */

import { Subcontractor } from '@/types/subcontractor';
import { Subcontract, SubcontractTradeItemDB, SubcontractResponsibilityDB } from '@/types/subcontract';
import { Project } from '@/types/project';
import { Trade, TradeItem } from '@/types/trade';
import { Responsibility } from '@/types/responsibility';

// ============= Backend Models (matches C# exactly) =============

export interface BackendProject {
  id: number;
  name: string;
  code: string;
  location: string;
  createdAt?: string;
  updatedAt?: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendTrade {
  id: number;
  name: string;
  category: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendTradeItem {
  id: number;
  tradeId?: number | null;
  name: string;
  unit?: string | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendResponsibility {
  id: number;
  name: string;
  description?: string | null;
  category?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendSubcontractor {
  id: number;
  companyName: string;
  representativeName: string;
  email: string;
  phone: string;
  secondaryphone:string;
  commercialRegistration: string;
  taxCardNo: string;
  status: string;
  totalProjects: number;
  currentProjects: number;
  registrationDate: string;
  createdAt?: string;
  updatedAt?: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendSubcontract {
  id: number;
  projectId?: number | null;
  subcontractorId?: number | null;
  contractNumber?: string | null;
  parentSubcontractId?: number | null;
  totalValue?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  dateOfIssuing?: string | null;
  description?: string | null;
  contractType: string;
  addendumNumber?: string | null;
  pdfUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  status?: string | null;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendSubcontractTradeItem {
  id: number;
  subcontractId?: number | null;
  tradeItemId?: number | null;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  wastagePercentage?: number | null;
  createdAt: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

export interface BackendSubcontractResponsibility {
  id: number;
  subcontractId?: number | null;
  responsibilityId?: number | null;
  createdAt: string;
  // Inherited from ChangeTrackedModel
  CreatedOn?: string | null;
  CreatedBy?: string | null;
  UpdatedOn?: string | null;
  UpdatedBy?: string | null;
}

// ============= Transform Functions =============

// Project Transformers
export function backendProjectToFrontend(backend: BackendProject): Project {
  return {
    id: String(backend.id),
    name: backend.name || '',
    code: backend.code || '',
    location: backend.location || '',
    createdAt: backend.createdAt,
    updatedAt: backend.updatedAt
  };
}

export function frontendProjectToBackend(frontend: Partial<Project>): Partial<BackendProject> {
  const backend: Partial<BackendProject> = {
    name: frontend.name,
    code: frontend.code,
    location: frontend.location
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  return backend;
}

// Trade Transformers
export function backendTradeToFrontend(backend: BackendTrade): Trade {
  return {
    id: String(backend.id),
    name: backend.name || '',
    category: backend.category || '',
    description: backend.description,
    createdAt: backend.createdAt,
    updatedAt: backend.updatedAt
  };
}

export function frontendTradeToBackend(frontend: Partial<Trade>): Partial<BackendTrade> {
  const backend: Partial<BackendTrade> = {
    name: frontend.name,
    category: frontend.category,
    description: frontend.description
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  return backend;
}

// TradeItem Transformers
export function backendTradeItemToFrontend(backend: BackendTradeItem): TradeItem {
  // Extensive normalization for all backend field variations
  const anyBackend = backend as any;
  
  // ID field variations (C# typically uses uppercase ID)
  const rawId = anyBackend.id ?? anyBackend.id ?? anyBackend.id;
  
  // TradeId field variations - C# might use different casing
  // Check flat properties first
  let rawTradeId = 
    anyBackend.tradeId ??     // camelCase
    anyBackend.TradeId ??     // PascalCase (C# common)
    anyBackend.tradeID ??     // mixed
    anyBackend.TradeID ??     // all caps
    anyBackend.trade_id;      // snake_case
  
  // If still null, check nested trade objects
  if (rawTradeId == null) {
    const nestedTrade = anyBackend.trade ?? anyBackend.Trade ?? anyBackend.tradeRef;
    if (nestedTrade) {
      rawTradeId = nestedTrade.id ?? nestedTrade.id ?? nestedTrade.id;
    }
  }

  // Debug logging removed for performance - use logger.debug() if needed

  return {
    id: rawId != null ? String(rawId) : '',
    tradeId: rawTradeId != null ? String(rawTradeId) : '',
    name: anyBackend.name || '',
    unit: anyBackend.unit || '',
    description: anyBackend.description || '',
    createdAt: anyBackend.createdAt || anyBackend.CreatedOn,
    updatedAt: anyBackend.updatedAt || anyBackend.UpdatedOn
  };
}

export function frontendTradeItemToBackend(frontend: Partial<TradeItem>): Partial<BackendTradeItem> {
  const backend: any = {
    name: frontend.name,
    unit: frontend.unit,
    description: frontend.description
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) {
      backend.id = id;
      backend.id = id; // Also add lowercase for safety
    }
  }

  // Send tradeId in ALL possible formats to ensure backend receives it
  if (frontend.tradeId) {
    const tradeId = parseInt(frontend.tradeId, 10);
    if (!isNaN(tradeId)) {
      backend.tradeId = tradeId;   // camelCase
      backend.TradeId = tradeId;   // PascalCase (C# common)
      backend.tradeID = tradeId;   // mixed
      backend.TradeID = tradeId;   // all caps
      backend.trade_id = tradeId;  // snake_case
    }
  }

  // Debug logging removed for performance

  return backend;
}

// Responsibility Transformers
export function backendResponsibilityToFrontend(backend: BackendResponsibility): Responsibility {
  return {
    id: String(backend.id),
    name: backend.name || '',
    description: backend.description,
    category: backend.category,
    createdAt: backend.createdAt,
    updatedAt: backend.updatedAt
  };
}

export function frontendResponsibilityToBackend(frontend: Partial<Responsibility>): Partial<BackendResponsibility> {
  const backend: Partial<BackendResponsibility> = {
    name: frontend.name,
    description: frontend.description,
    category: frontend.category
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  return backend;
}

// Subcontractor Transformers
export function backendSubcontractorToFrontend(backend: BackendSubcontractor): Subcontractor {
  // Cast to any to safely handle PascalCase / snake_case field names from C# backend
  const b = backend as any;
  return {
    id: String(b.id ?? b.ID ?? 0),
    companyName:           b.companyName            || b.CompanyName             || b.company_name             || '',
    representativeName:    b.representativeName      || b.RepresentativeName       || b.representative_name      || '',
    email:                 b.email                  || b.Email                   || b.email_address            || '',
    phone:                 b.phone                  || b.Phone                   || b.phone_number             || '',
    secondaryphone:        b.secondaryphone          || b.Secondaryphone          || b.SecondaryPhone           || b.secondary_phone          || '',
    commercialRegistration: b.commercialRegistration || b.CommercialRegistration  || b.commercial_registration  || '',
    taxCardNo:             b.taxCardNo               || b.TaxCardNo               || b.tax_card_no              || '',
    status:                b.status                  || b.Status                  || 'active',
    registrationDate:      b.registrationDate        || b.RegistrationDate        || b.registration_date,
    createdAt:             b.createdAt               || b.CreatedAt               || b.CreatedOn,
    updatedAt:             b.updatedAt               || b.UpdatedAt               || b.UpdatedOn,
  };
}

export function frontendSubcontractorToBackend(frontend: Partial<Subcontractor>): Partial<BackendSubcontractor> {
  const backend: Partial<BackendSubcontractor> = {
    companyName: frontend.companyName,
    representativeName: frontend.representativeName,
    email: frontend.email,
    phone: frontend.phone,
    commercialRegistration: frontend.commercialRegistration,
    taxCardNo: frontend.taxCardNo,
    status: frontend.status || 'active',
    registrationDate: frontend.registrationDate || new Date().toISOString(),
    totalProjects: 0,
    currentProjects: 0
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) {
      backend.id = id;
    }
  }

  return backend;
}

// Subcontract Transformers
export function backendSubcontractToFrontend(backend: BackendSubcontract): Partial<Subcontract> {
  return {
    id: String(backend.id),
    contractNumber: backend.contractNumber || '',
    projectId: backend.projectId ? String(backend.projectId) : '',
    subcontractorId: backend.subcontractorId ? String(backend.subcontractorId) : '',
    parentSubcontractId: backend.parentSubcontractId ? String(backend.parentSubcontractId) : undefined,
    totalValue: backend.totalValue || 0,
    startDate: backend.startDate || '',
    endDate: backend.endDate || '',
    dateOfIssuing: backend.dateOfIssuing,
    description: backend.description,
    contractType: (backend.contractType as any) || 'subcontract',
    addendumNumber: backend.addendumNumber,
    pdfUrl: backend.pdfUrl,
    createdAt: backend.createdAt,
    updatedAt: backend.updatedAt,
    status: (backend.status as any) || 'draft'
  };
}

export function frontendSubcontractToBackend(frontend: Partial<Subcontract>): Partial<BackendSubcontract> {
  const backend: Partial<BackendSubcontract> = {
    contractNumber: frontend.contractNumber,
    totalValue: frontend.totalValue,
    startDate: frontend.startDate,
    endDate: frontend.endDate,
    dateOfIssuing: frontend.dateOfIssuing,
    description: frontend.description,
    contractType: frontend.contractType || 'subcontract',
    addendumNumber: frontend.addendumNumber,
    pdfUrl: frontend.pdfUrl,
    status: frontend.status
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  if (frontend.projectId) {
    const projectId = parseInt(frontend.projectId, 10);
    if (!isNaN(projectId)) backend.projectId = projectId;
  }

  if (frontend.subcontractorId) {
    const subcontractorId = parseInt(frontend.subcontractorId, 10);
    if (!isNaN(subcontractorId)) backend.subcontractorId = subcontractorId;
  }

  if (frontend.parentSubcontractId) {
    const parentId = parseInt(frontend.parentSubcontractId, 10);
    if (!isNaN(parentId)) backend.parentSubcontractId = parentId;
  }

  return backend;
}

// SubcontractTradeItem Transformers
export function backendSubcontractTradeItemToFrontend(backend: BackendSubcontractTradeItem): SubcontractTradeItemDB {
  return {
    id: String(backend.id),
    subcontractId: backend.subcontractId ? String(backend.subcontractId) : '',
    tradeItemId: backend.tradeItemId ? String(backend.tradeItemId) : '',
    quantity: backend.quantity || 0,
    unitPrice: backend.unitPrice || 0,
    totalPrice: backend.totalPrice || 0,
    wastagePercentage: backend.wastagePercentage,
    createdAt: backend.createdAt,
    updatedAt: backend.createdAt // Backend only has createdAt
  };
}

export function frontendSubcontractTradeItemToBackend(frontend: Partial<SubcontractTradeItemDB>): Partial<BackendSubcontractTradeItem> {
  const backend: Partial<BackendSubcontractTradeItem> = {
    quantity: frontend.quantity,
    unitPrice: frontend.unitPrice,
    totalPrice: frontend.totalPrice,
    wastagePercentage: frontend.wastagePercentage
  };

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  if (frontend.subcontractId) {
    const subcontractId = parseInt(frontend.subcontractId, 10);
    if (!isNaN(subcontractId)) backend.subcontractId = subcontractId;
  }

  if (frontend.tradeItemId) {
    const tradeItemId = parseInt(frontend.tradeItemId, 10);
    if (!isNaN(tradeItemId)) backend.tradeItemId = tradeItemId;
  }

  return backend;
}

// SubcontractResponsibility Transformers
export function backendSubcontractResponsibilityToFrontend(backend: BackendSubcontractResponsibility): SubcontractResponsibilityDB {
  return {
    id: String(backend.id),
    subcontractId: backend.subcontractId ? String(backend.subcontractId) : '',
    responsibilityId: backend.responsibilityId ? String(backend.responsibilityId) : '',
    createdAt: backend.createdAt
  };
}

export function frontendSubcontractResponsibilityToBackend(frontend: Partial<SubcontractResponsibilityDB>): Partial<BackendSubcontractResponsibility> {
  const backend: Partial<BackendSubcontractResponsibility> = {};

  if (frontend.id) {
    const id = parseInt(frontend.id, 10);
    if (!isNaN(id)) backend.id = id;
  }

  if (frontend.subcontractId) {
    const subcontractId = parseInt(frontend.subcontractId, 10);
    if (!isNaN(subcontractId)) backend.subcontractId = subcontractId;
  }

  if (frontend.responsibilityId) {
    const responsibilityId = parseInt(frontend.responsibilityId, 10);
    if (!isNaN(responsibilityId)) backend.responsibilityId = responsibilityId;
  }

  return backend;
}
