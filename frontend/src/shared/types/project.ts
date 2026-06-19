// ============= Project Types =============
// Matches Backend C# Project model

export interface Project {
  id: string;
  name: string;
  code: string;
  location: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============= Request Types =============

export interface CreateProjectRequest {
  name: string;
  code: string;
  location: string;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}

// ============= Form Data Types =============

export interface ProjectFormData {
  name: string;
  code: string;
  location: string;
}

// ============= Search & Filter Types =============

export interface ProjectSearchFilters {
  name: string;
  code: string;
  location: string;
}



