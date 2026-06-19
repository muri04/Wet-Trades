import { apiService } from "./apiService";
import { Subcontractor, CreateSubcontractorRequest } from "@/types/subcontractor";
import {
  backendSubcontractorToFrontend,
  type BackendSubcontractor,
} from "@/shared/utils/backendTransformers";
import {
  normalizeListResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from "./utils/responseNormalizer";

export interface UpdateSubcontractorRequest extends Partial<CreateSubcontractorRequest> {}

class SubcontractorsApi {
  private readonly endpoint = "/Subcontractor";

  async getAll(): Promise<{ items: Subcontractor[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoint);
    const normalized = normalizeListResponse<BackendSubcontractor>(response, {
      context: 'SubcontractorsApi.getAll',
    });
    return {
      items: normalized.items.map(backendSubcontractorToFrontend),
      count: normalized.count,
    };
  }

  async getById(id: string): Promise<Subcontractor> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoint}?where=${whereClause}&take=1&skip=0`
    );
    const normalized = normalizeListResponse<BackendSubcontractor>(response, {
      context: 'SubcontractorsApi.getById',
      throwOnEmpty: true,
    });
    return backendSubcontractorToFrontend(normalized.items[0]);
  }

  async create(subcontractorData: CreateSubcontractorRequest): Promise<Subcontractor[]> {
    const dataToSend = [{
      companyName: subcontractorData.companyName || "",
      representativeName: subcontractorData.representativeName || "",
      commercialRegistration: subcontractorData.commercialRegistration || "",
      taxCardNo: subcontractorData.taxCardNo || "",
      email: subcontractorData.email || "",
      phone: subcontractorData.phone || "",
      secondaryphone: subcontractorData.secondaryphone || "",
      status: "Active",
      totalProjects: 0,
      currentProjects: 0,
      registrationDate: "0001-01-01T00:00:00",
      subcontracts: [],
      alerts: [],
    }];

    const response = await apiService.post<unknown>(this.endpoint, dataToSend);
    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractorsApi.create',
    });

    if (!normalized.success) {
      throw new Error('Subcontractor creation failed');
    }

    const created = normalizeListResponse<BackendSubcontractor>(
      normalized.data ?? response,
      { context: 'SubcontractorsApi.create' }
    );

    return created.items.map(backendSubcontractorToFrontend);
  }

  async update(id: string, subcontractorData: UpdateSubcontractorRequest): Promise<Subcontractor> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid subcontractor ID: ${id}`);
    }

    const dataToSend = [{
      id: numericId,
      companyName: subcontractorData.companyName || "",
      representativeName: subcontractorData.representativeName || "",
      commercialRegistration: subcontractorData.commercialRegistration || "",
      taxCardNo: subcontractorData.taxCardNo || "",
      email: subcontractorData.email || "",
      phone: subcontractorData.phone || "",
      secondaryphone: subcontractorData.secondaryphone || "",
      status: "Active",
      totalProjects: 0,
      currentProjects: 0,
      registrationDate: "0001-01-01T00:00:00",
      subcontracts: [],
      alerts: [],
      createdOn: "1900-01-01T00:00:00",
      createdBy: "",
      updatedOn: "0001-01-01T00:00:00",
      updatedBy: "",
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoint}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractorsApi.update',
    });

    validateMutationSuccess(normalized, [numericId], 'SubcontractorsApi.update');

    return {
      id,
      companyName: subcontractorData.companyName || "",
      representativeName: subcontractorData.representativeName || "",
      email: subcontractorData.email || "",
      phone: subcontractorData.phone || "",
      secondaryphone: subcontractorData.secondaryphone || "",
      commercialRegistration: subcontractorData.commercialRegistration || "",
      taxCardNo: subcontractorData.taxCardNo || "",
      status: "Active",
      registrationDate: new Date().toISOString(),
    };
  }

  async delete(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoint}?IDs=${id}`);
  }

  async search(query: string): Promise<{ items: Subcontractor[]; count: number }> {
    try {
      const response = await apiService.get<unknown>(
        `${this.endpoint}/search`,
        { q: query }
      );
      const normalized = normalizeListResponse<BackendSubcontractor>(response, {
        context: 'SubcontractorsApi.search',
      });
      return {
        items: normalized.items.map(backendSubcontractorToFrontend),
        count: normalized.count,
      };
    } catch {
      return { items: [], count: 0 };
    }
  }
}

export const subcontractorsApi = new SubcontractorsApi();
