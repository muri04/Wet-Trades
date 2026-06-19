// ============= Subcontractor Types =============
// Internal Frontend representation (uses string id for consistency)

export interface Subcontractor {
  id: string;  // Internal uses string, transformed from backend int ID
  companyName: string;
  representativeName: string;
  email: string;
  phone: string;
  secondaryphone: string;
  commercialRegistration: string;
  taxCardNo: string;
  status: string;
  registrationDate: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============= Request Types =============

export interface CreateSubcontractorRequest {
  // User-provided fields
  companyName: string;
  representativeName: string;
  email: string;
  phone: string;
  secondaryphone: string;
  commercialRegistration: string;
  taxCardNo: string;
  contactPerson?: string;
  address?: string;
  
  // Auto-populated fields (added automatically by API layer if not provided)
  status?: string;
  totalProjects?: number;
  currentProjects?: number;
  registrationDate?: string;
}

export interface UpdateSubcontractorRequest extends Partial<CreateSubcontractorRequest> {}

// ============= Form Data Types =============

export interface SubcontractorFormData {
  companyName: string;
  representativeName: string;
  email: string;
  phone: string;
  secondaryphone: string;
  commercialRegistration: string;
  taxCardNo: string;
  status?: string;
}
