import { apiService } from "./apiService";
import {
  Responsibility,
  CreateResponsibilityRequest,
} from "@/types/responsibility";
import {
  backendResponsibilityToFrontend,
  type BackendResponsibility
} from '@/shared/utils/backendTransformers';
import {
  normalizeListResponse,
  normalizeItemResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from './utils/responseNormalizer';

export interface UpdateResponsibilityRequest extends Partial<CreateResponsibilityRequest> {}

class ResponsibilitiesApi {
  private readonly endpoint = "/Responsibility";

  async getAll(): Promise<{ items: Responsibility[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoint);
    const normalized = normalizeListResponse<BackendResponsibility>(response, {
      context: 'ResponsibilitiesApi.getAll',
    });
    return { 
      items: normalized.items.map(backendResponsibilityToFrontend), 
      count: normalized.count 
    };
  }

  async getById(id: string): Promise<Responsibility> {
    const response = await apiService.get<unknown>(`${this.endpoint}/${id}`);
    const normalized = normalizeItemResponse<BackendResponsibility>(response, {
      context: 'ResponsibilitiesApi.getById',
      throwOnEmpty: true,
    });
    
    if (!normalized.found || !normalized.item) {
      throw new Error(`Responsibility with ID ${id} not found`);
    }
    
    return backendResponsibilityToFrontend(normalized.item);
  }

  async create(
    responsibilityData: CreateResponsibilityRequest | CreateResponsibilityRequest[]
  ): Promise<Responsibility[]> {
    const dataToSend = Array.isArray(responsibilityData)
      ? responsibilityData
      : [responsibilityData];
    
    const response = await apiService.post<unknown>(this.endpoint, dataToSend);
    
    const normalized = normalizeMutationResponse(response, {
      context: 'ResponsibilitiesApi.create',
    });
    
    if (!normalized.success) {
      throw new Error('Responsibility creation failed');
    }
    
    const createdItems = normalizeListResponse<BackendResponsibility>(
      normalized.data ?? response,
      { context: 'ResponsibilitiesApi.create' }
    );
    
    return createdItems.items.map(backendResponsibilityToFrontend);
  }

  async createSingle(item: CreateResponsibilityRequest): Promise<Responsibility> {
    const responsibilities = await this.create([item]);
    if (responsibilities.length === 0) {
      throw new Error('Failed to create responsibility: no items returned');
    }
    return responsibilities[0];
  }

  async update(id: string, responsibilityData: UpdateResponsibilityRequest): Promise<Responsibility> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid responsibility ID: ${id}`);
    }

    const dataToSend = [{
      ID: numericId,
      name: responsibilityData.name,
      description: responsibilityData.description,
      category: responsibilityData.category,
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoint}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'ResponsibilitiesApi.update',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'ResponsibilitiesApi.update');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      name: responsibilityData.name ?? "",
      description: responsibilityData.description ?? "",
      category: responsibilityData.category ?? "",
    };
  }

  async delete(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoint}?IDs=${id}`);
  }

  async search(query: string): Promise<{ items: Responsibility[]; count: number }> {
    try {
      const response = await apiService.get<unknown>(
        `${this.endpoint}/search`,
        { q: query }
      );
      const normalized = normalizeListResponse<BackendResponsibility>(response, {
        context: 'ResponsibilitiesApi.search',
      });
      return {
        items: normalized.items.map(backendResponsibilityToFrontend),
        count: normalized.count,
      };
    } catch {
      return { items: [], count: 0 };
    }
  }
}

export const responsibilitiesApi = new ResponsibilitiesApi();
