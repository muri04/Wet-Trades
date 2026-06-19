import { apiService } from "./apiService";
import { Project, CreateProjectRequest } from '@/types/project';
import { 
  backendProjectToFrontend, 
  type BackendProject 
} from '@/shared/utils/backendTransformers';
import {
  normalizeListResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from './utils/responseNormalizer';

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}

class ProjectsApi {
  private readonly endpoint = "/Project";

  async getAll(): Promise<{ items: Project[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoint);
    const normalized = normalizeListResponse<BackendProject>(response, {
      context: 'ProjectsApi.getAll',
    });
    return { 
      items: normalized.items.map(backendProjectToFrontend), 
      count: normalized.count 
    };
  }

  async getById(id: string): Promise<Project> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoint}?where=${whereClause}&take=1&skip=0`
    );
    
    const normalized = normalizeListResponse<BackendProject>(response, {
      context: 'ProjectsApi.getById',
      throwOnEmpty: true,
    });
    
    if (normalized.items.length === 0) {
      throw new Error(`Project with ID ${id} not found`);
    }
    
    return backendProjectToFrontend(normalized.items[0]);
  }

  async create(projectData: CreateProjectRequest | CreateProjectRequest[]): Promise<Project[]> {
    const dataToSend = Array.isArray(projectData) ? projectData : [projectData];
    const response = await apiService.post<unknown>(this.endpoint, dataToSend);
    
    const normalized = normalizeMutationResponse(response, { context: 'ProjectsApi.create' });
    if (!normalized.success) {
      throw new Error('Project creation failed');
    }
    
    const createdItems = normalizeListResponse<BackendProject>(normalized.data ?? response, {
      context: 'ProjectsApi.create',
    });
    
    return createdItems.items.map(backendProjectToFrontend);
  }

  async update(id: string, projectData: UpdateProjectRequest): Promise<Project> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid project ID: ${id}`);
    }

    const dataToSend = [{
      ID: numericId,
      name: projectData.name,
      code: projectData.code,
      location: projectData.location,
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoint}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'ProjectsApi.update',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'ProjectsApi.update');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      name: projectData.name ?? "",
      code: projectData.code ?? "",
      location: projectData.location ?? "",
    };
  }

  async delete(id: string): Promise<void> {
    const response = await apiService.delete<unknown>(`${this.endpoint}?IDs=${id}`);
    normalizeMutationResponse(response, { context: 'ProjectsApi.delete' });
  }

  async search(query: string): Promise<{ items: Project[]; count: number }> {
    try {
      const response = await apiService.get<unknown>(
        `${this.endpoint}/search`,
        { q: query }
      );
      
      const normalized = normalizeListResponse<BackendProject>(response, {
        context: 'ProjectsApi.search',
      });
      
      return { 
        items: normalized.items.map(backendProjectToFrontend), 
        count: normalized.count 
      };
    } catch {
      return { items: [], count: 0 };
    }
  }
}

export const projectsApi = new ProjectsApi();
