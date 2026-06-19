// REST API type definitions - replacing Supabase types

// Type aliases for cleaner code
export interface Project {
  id: string;
  name: string;
  code: string;
  location: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectInsert {
  name: string;
  code: string;
  location: string;
}

export interface ProjectUpdate {
  name?: string;
  code?: string;
  location?: string;
}

export interface Subcontractor {
  id: string;
  company_name: string;
  representative_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  commercial_registration: string;
  tax_card_no: string;
  created_at: string;
  updated_at: string;
}

export interface SubcontractorInsert {
  company_name: string;
  representative_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address?: string;
  commercial_registration: string;
  tax_card_no: string;
}

export interface SubcontractorUpdate extends Partial<SubcontractorInsert> {}

export interface Trade {
  id: string;
  name: string;
  category: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface TradeInsert {
  name: string;
  category: string;
  description: string;
}

export interface TradeUpdate extends Partial<TradeInsert> {}

export interface TradeItem {
  id: string;
  tradeId: string;
  name: string;
  unit: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface TradeItemInsert {
  tradeId: string;
  name: string;
  unit: string;
  description: string;
}

export interface TradeItemUpdate extends Partial<TradeItemInsert> {}

export interface Subcontract {
  id: string;
  subcontractId: string;
  projectId: string;
  subcontractorId: string;
  status: string;
  totalValue: number;
  startDate: string;
  endDate: string;
  description?: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubcontractInsert {
  subcontractId: string;
  projectId: string;
  subcontractorId: string;
  status: string;
  totalValue: number;
  startDate: string;
  endDate: string;
  description?: string;
  pdfUrl?: string;
}

export interface SubcontractUpdate extends Partial<SubcontractInsert> {}

export interface SubcontractTradeItem {
  id: string;
  subcontractId: string;
  tradeItemId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubcontractTradeItemInsert {
  subcontractId: string;
  tradeItemId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SubcontractTradeItemUpdate extends Partial<SubcontractTradeItemInsert> {}

export interface SubcontractResponsibility {
  id: string;
  subcontractId: string;
  responsibilityId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubcontractResponsibilityInsert {
  subcontractId: string;
  responsibilityId: string;
}

export interface SubcontractResponsibilityUpdate extends Partial<SubcontractResponsibilityInsert> {}

export interface Responsibility {
  id: string;
  name: string;
  description?: string;
  category?: string;
}

export interface ResponsibilityInsert {
  name: string;
  description?: string;
  category?: string;
}

export interface ResponsibilityUpdate extends Partial<ResponsibilityInsert> {}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  role: string;
  company?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfileInsert {
  user_id: string;
  full_name: string;
  role: string;
  company?: string;
  phone?: string;
}

export interface UserProfileUpdate extends Partial<UserProfileInsert> {}