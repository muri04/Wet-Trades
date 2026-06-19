// ============= Responsibility Types =============
// Matches Backend C# Responsibility model

export interface Responsibility {
  id: string;
  name: string;
  description: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============= Request Types =============

export interface CreateResponsibilityRequest {
  name: string;
  category: string;
  description: string;
}

export interface UpdateResponsibilityRequest extends Partial<CreateResponsibilityRequest> {}

// ============= Form Data Types =============

export interface ResponsibilityFormData {
  name: string;
  description?: string;
  category?: string;
}

// ============= Search & Filter Types =============

export interface ResponsibilitySearchFilters {
  name: string;
  category: string;
  isActive: string;
}