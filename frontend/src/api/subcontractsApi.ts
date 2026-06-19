import { apiService } from "./apiService";
import { 
  Subcontract,
  CreateSubcontractRequest,
  SubcontractTradeItemDB,
  SubcontractResponsibilityDB
} from "@/types/subcontract";
import { 
  Subcontractor,
  CreateSubcontractorRequest 
} from "@/types/subcontractor";
import { Responsibility } from "@/types/responsibility";
import { backendSubcontractorToFrontend, type BackendSubcontractor } from "@/shared/utils/backendTransformers";
import {
  normalizeListResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from './utils/responseNormalizer';

// Re-export types for backward compatibility
export type { 
  Subcontract,
  CreateSubcontractRequest,
  Subcontractor,
  CreateSubcontractorRequest,
  Responsibility
};

export type SubcontractTradeItem = SubcontractTradeItemDB;
export type SubcontractResponsibility = SubcontractResponsibilityDB;

class SubcontractsApi {
  private readonly endpoints = {
    subcontracts: "/Subcontract",
    subcontractors: "/Subcontractor",
    subcontractTradeItems: "/SubcontractTradeItem",
    responsibilities: "/Responsibility",
    subcontractResponsibilities: "/SubcontractResponsibility",
  };

  // ============ Subcontract Methods ============

  async getHighValueSubcontracts(): Promise<{ items: Subcontract[]; count: number }> {
    const HIGH_VALUE_THRESHOLD = 5_000_000;
    
    const response = await apiService.get<unknown>(
      `${this.endpoints.subcontracts}?includes=childSubcontracts`
    );
    
    const normalized = normalizeListResponse<Subcontract>(response, {
      context: 'SubcontractsApi.getHighValueSubcontracts',
    });

    const parentSubcontracts = normalized.items.filter((sc: Subcontract & { parentSubcontractId?: string }) => {
      return !sc.parentSubcontractId && 
        (sc.contractType?.toLowerCase() === 'subcontract' || !sc.contractType);
    });

    const highValueSubcontracts = parentSubcontracts
      .map((sc: Subcontract & { childSubcontracts?: Subcontract[] }) => {
        const childSum = (sc.childSubcontracts ?? []).reduce(
          (sum, child) => sum + (child.totalValue ?? 0), 0
        );
        return {
          ...sc,
          aggregatedTotalValue: (sc.totalValue ?? 0) + childSum,
          addendumCount: (sc.childSubcontracts ?? []).length,
        };
      })
      .filter((sc) => sc.aggregatedTotalValue >= HIGH_VALUE_THRESHOLD)
      .sort((a, b) => b.aggregatedTotalValue - a.aggregatedTotalValue);

    return { items: highValueSubcontracts, count: highValueSubcontracts.length };
  }

  async getAllSubcontracts(options?: { includes?: string }): Promise<{ items: Subcontract[]; count: number }> {
    const includes = options?.includes;
    const url = includes
      ? `${this.endpoints.subcontracts}?includes=${includes}`
      : this.endpoints.subcontracts;
    const response = await apiService.get<unknown>(url);
    const normalized = normalizeListResponse<Subcontract>(response, {
      context: 'SubcontractsApi.getAllSubcontracts',
    });
    return { items: normalized.items, count: normalized.count };
  }

  async getSubcontractById(id: string): Promise<Subcontract> {
    const includes = [
      'childSubcontracts',
      'subcontractTradeItems.tradeItem.trade',
      'subcontractResponsibilities.responsibility',
    ].join(',');
    
    const response = await apiService.get<unknown>(
      `${this.endpoints.subcontracts}?includes=${includes}&where=ID=${id}`
    );
    
    const normalized = normalizeListResponse<Subcontract>(response, {
      context: 'SubcontractsApi.getSubcontractById',
      throwOnEmpty: true,
    });
    
    if (normalized.items.length === 0) {
      throw new Error(`Subcontract with ID ${id} not found`);
    }
    
    return normalized.items[0];
  }

  async createSubcontract(
    contractData: CreateSubcontractRequest | CreateSubcontractRequest[]
  ): Promise<Subcontract[]> {
    const dataArray = Array.isArray(contractData) ? contractData : [contractData];

    const transformedData = dataArray.map(item => ({
      ...item,
      projectId: item.projectId ? parseInt(String(item.projectId), 10) : undefined,
      subcontractorId: item.subcontractorId ? parseInt(String(item.subcontractorId), 10) : undefined,
      parentSubcontractId: item.parentSubcontractId ? parseInt(String(item.parentSubcontractId), 10) : undefined,
    }));

    const response = await apiService.post<unknown>(
      `${this.endpoints.subcontracts}?retFull=false`,
      transformedData
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.createSubcontract',
    });

    if (!normalized.success) {
      throw new Error('Subcontract creation failed');
    }

    const createdItems = normalizeListResponse<Subcontract>(normalized.data ?? response, {
      context: 'SubcontractsApi.createSubcontract',
    });

    return createdItems.items;
  }

  async updateSubcontract(
    id: string,
    contractData: Partial<CreateSubcontractRequest>
  ): Promise<Subcontract> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid subcontract ID: ${id}`);
    }

    const dataToSend = [{
      id: numericId,
      contractNumber: contractData.contractNumber,
      projectId: contractData.projectId ? parseInt(String(contractData.projectId), 10) : undefined,
      subcontractorId: contractData.subcontractorId ? parseInt(String(contractData.subcontractorId), 10) : undefined,
      totalValue: contractData.totalValue,
      startDate: contractData.startDate,
      endDate: contractData.endDate,
      dateOfIssuing: contractData.dateOfIssuing,
      description: contractData.description,
      contractType: contractData.contractType,
      addendumNumber: contractData.addendumNumber,
      parentSubcontractId: contractData.parentSubcontractId ? parseInt(String(contractData.parentSubcontractId), 10) : undefined,
      pdfUrl: contractData.pdfUrl,
      status: contractData.status,
      subcontractTradeItems: contractData.subcontractTradeItems || [],
      subcontractResponsibilities: contractData.subcontractResponsibilities || []
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoints.subcontracts}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.updateSubcontract',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'SubcontractsApi.updateSubcontract');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      contractNumber: contractData.contractNumber ?? '',
      projectId: String(contractData.projectId ?? ''),
      subcontractorId: String(contractData.subcontractorId ?? ''),
      totalValue: contractData.totalValue ?? 0,
      startDate: contractData.startDate ?? '',
      endDate: contractData.endDate ?? '',
      dateOfIssuing: contractData.dateOfIssuing,
      description: contractData.description,
      contractType: (contractData.contractType || 'subcontract') as Subcontract['contractType'],
      addendumNumber: contractData.addendumNumber,
      parentSubcontractId: contractData.parentSubcontractId ? String(contractData.parentSubcontractId) : undefined,
      pdfUrl: contractData.pdfUrl,
      status: (contractData.status || 'draft') as Subcontract['status'],
      createdAt: '',
      updatedAt: new Date().toISOString()
    };
  }

  async deleteSubcontract(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.subcontracts}?IDs=${id}`);
  }

  async searchSubcontracts(query: string): Promise<{ items: Subcontract[]; count: number }> {
    try {
      const response = await apiService.get<unknown>(
        `${this.endpoints.subcontracts}/search`,
        { q: query }
      );
      const normalized = normalizeListResponse<Subcontract>(response, {
        context: 'SubcontractsApi.searchSubcontracts',
      });
      return { items: normalized.items, count: normalized.count };
    } catch {
      return { items: [], count: 0 };
    }
  }

  // ============ Subcontractor Methods ============

  async getAllSubcontractors(): Promise<{ items: Subcontractor[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoints.subcontractors);
    const normalized = normalizeListResponse<BackendSubcontractor>(response, {
      context: 'SubcontractsApi.getAllSubcontractors',
    });
    return { 
      items: normalized.items.map(backendSubcontractorToFrontend), 
      count: normalized.count 
    };
  }

  async getSubcontractorById(id: string): Promise<Subcontractor> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoints.subcontractors}?where=${whereClause}&take=1&skip=0`
    );
    const normalized = normalizeListResponse<BackendSubcontractor>(response, {
      context: 'SubcontractsApi.getSubcontractorById',
      throwOnEmpty: true,
    });
    return backendSubcontractorToFrontend(normalized.items[0]);
  }

  async createSubcontractor(contractorData: CreateSubcontractorRequest): Promise<Subcontractor> {
    const formattedDate = new Date().toISOString().split('.')[0];

    const dataToSend = [{
      companyName: contractorData.companyName || '',
      representativeName: contractorData.representativeName || '',
      commercialRegistration: contractorData.commercialRegistration || '',
      taxCardNo: contractorData.taxCardNo || '',
      email: contractorData.email || '',
      phone: contractorData.phone || '',
      secondaryphone: contractorData.secondaryphone || '',
      status: "Active",
      totalProjects: 0,
      currentProjects: 0,
      registrationDate: "0001-01-01T00:00:00",
      subcontracts: [],
      alerts: []
    }];

    const response = await apiService.post<unknown>(this.endpoints.subcontractors, dataToSend);
    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.createSubcontractor',
    });

    if (!normalized.success) {
      throw new Error('Subcontractor creation failed');
    }

    // Fallback if backend doesn't return the created item
    const fallback: Subcontractor = {
      id: '',
      companyName: contractorData.companyName || '',
      representativeName: contractorData.representativeName || '',
      commercialRegistration: contractorData.commercialRegistration || '',
      taxCardNo: contractorData.taxCardNo || '',
      email: contractorData.email || '',
      phone: contractorData.phone || '',
      secondaryphone: contractorData.secondaryphone || '',
      status: "Active",
      registrationDate: formattedDate,
    };

    const rawData = normalized.data ?? response;
    if (rawData && typeof rawData === 'object') {
      const createdItems = normalizeListResponse<BackendSubcontractor>(rawData, {
        context: 'SubcontractsApi.createSubcontractor',
      });
      if (createdItems.items.length > 0) {
        return backendSubcontractorToFrontend(createdItems.items[0]);
      }
    }

    return fallback;
  }

  async updateSubcontractor(
    id: string,
    contractorData: Partial<CreateSubcontractorRequest>
  ): Promise<Subcontractor> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid subcontractor ID: ${id}`);
    }

    const dataToSend = [{
      id: numericId,
      companyName: contractorData.companyName || '',
      representativeName: contractorData.representativeName || '',
      commercialRegistration: contractorData.commercialRegistration || '',
      taxCardNo: contractorData.taxCardNo || '',
      email: contractorData.email || '',
      phone: contractorData.phone || '',
      secondaryphone: contractorData.secondaryphone || '',
      status: "Active",
      totalProjects: 0,
      currentProjects: 0,
      registrationDate: "0001-01-01T00:00:00",
      subcontracts: [],
      alerts: [],
      createdOn: "1900-01-01T00:00:00",
      createdBy: "",
      updatedOn: "0001-01-01T00:00:00",
      updatedBy: ""
    }];

    const response = await apiService.put<unknown>(
      `${this.endpoints.subcontractors}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.updateSubcontractor',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'SubcontractsApi.updateSubcontractor');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      companyName: contractorData.companyName || '',
      representativeName: contractorData.representativeName || '',
      email: contractorData.email || '',
      phone: contractorData.phone || '',
      secondaryphone: contractorData.secondaryphone || '',
      commercialRegistration: contractorData.commercialRegistration || '',
      taxCardNo: contractorData.taxCardNo || '',
      status: 'Active',
      registrationDate: new Date().toISOString()
    };
  }

  async deleteSubcontractor(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.subcontractors}?IDs=${id}`);
  }

  // ============ Subcontract Trade Items ============

  async getSubcontractTradeItems(subcontractId: string) {
    try {
      const whereClause = encodeURIComponent(`subcontractId=${subcontractId}`);
      const response = await apiService.get<unknown>(
        `${this.endpoints.subcontractTradeItems}?where=${whereClause}&take=0&skip=0`
      );
      const normalized = normalizeListResponse<SubcontractTradeItem>(response, {
        context: 'SubcontractsApi.getSubcontractTradeItems',
      });
      return { items: normalized.items, count: normalized.count };
    } catch {
      return { items: [], count: 0 };
    }
  }

  async createSubcontractTradeItem(item: SubcontractTradeItem) {
    const response = await apiService.post<unknown>(this.endpoints.subcontractTradeItems, [item]);
    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.createSubcontractTradeItem',
    });
    if (!normalized.success) {
      throw new Error('Trade item creation failed');
    }
    const createdItems = normalizeListResponse<SubcontractTradeItem>(normalized.data ?? response, {
      context: 'SubcontractsApi.createSubcontractTradeItem',
    });
    return createdItems.items.length > 0 ? createdItems.items[0] : null;
  }

  async deleteSubcontractTradeItem(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.subcontractTradeItems}?IDs=${id}`);
  }

  // ============ Subcontract Responsibilities ============

  async getSubcontractResponsibilities(subcontractId: string) {
    try {
      const whereClause = encodeURIComponent(`subcontractId=${subcontractId}`);
      const response = await apiService.get<unknown>(
        `${this.endpoints.subcontractResponsibilities}?where=${whereClause}&take=0&skip=0`
      );
      const normalized = normalizeListResponse<SubcontractResponsibility>(response, {
        context: 'SubcontractsApi.getSubcontractResponsibilities',
      });
      return { items: normalized.items, count: normalized.count };
    } catch {
      return { items: [], count: 0 };
    }
  }

  async createSubcontractResponsibility(item: SubcontractResponsibility) {
    const response = await apiService.post<unknown>(this.endpoints.subcontractResponsibilities, [item]);
    const normalized = normalizeMutationResponse(response, {
      context: 'SubcontractsApi.createSubcontractResponsibility',
    });
    if (!normalized.success) {
      throw new Error('Responsibility creation failed');
    }
    const createdItems = normalizeListResponse<SubcontractResponsibility>(normalized.data ?? response, {
      context: 'SubcontractsApi.createSubcontractResponsibility',
    });
    return createdItems.items.length > 0 ? createdItems.items[0] : null;
  }

  async deleteSubcontractResponsibility(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoints.subcontractResponsibilities}?IDs=${id}`);
  }

  // ============ Responsibilities (standalone) ============

  async getResponsibilities(): Promise<{ items: Responsibility[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoints.responsibilities);
    const normalized = normalizeListResponse<Responsibility>(response, {
      context: 'SubcontractsApi.getResponsibilities',
    });
    return { items: normalized.items, count: normalized.count };
  }

  async getResponsibilityById(id: string): Promise<Responsibility> {
    const whereClause = encodeURIComponent(`ID=${id}`);
    const response = await apiService.get<unknown>(
      `${this.endpoints.responsibilities}?where=${whereClause}&take=1&skip=0`
    );
    const normalized = normalizeListResponse<Responsibility>(response, {
      context: 'SubcontractsApi.getResponsibilityById',
      throwOnEmpty: true,
    });
    return normalized.items[0];
  }
}

export const subcontractsApi = new SubcontractsApi();
