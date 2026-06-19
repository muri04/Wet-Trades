import {
  subcontractsApi,
  Subcontract,
  SubcontractTradeItem,
  CreateSubcontractRequest,
  CreateSubcontractorRequest,
} from "@/api/subcontractsApi";

import { Subcontractor } from "@/types/subcontractor";
import { deleteConfirmationService } from "@/shared/contexts/DeleteConfirmationContext";
import { projectService } from "./newProjectService";
import { subcontractorService as subcontractorAPIService } from "./newSubcontractorService";

export class SubcontractService {
  async getAll(): Promise<{ items: Subcontract[]; count: number }> {
    return subcontractsApi.getAllSubcontracts();
  }

  async getById(id: string): Promise<Subcontract> {
    return subcontractsApi.getSubcontractById(id);
  }

  async getWithDetails(id: string) {
    return this.getById(id);
  }

  /**
   * Fetch all subcontracts with enriched trade items, project/subcontractor names,
   * and responsibilities. Uses a SINGLE request with includes to get nested data,
   * plus parallel bulk fetches for lookup data (projects, subcontractors).
   * Zero per-subcontract requests.
   */
  /**
   * Fetch all subcontracts with enriched trade items, project/subcontractor names,
   * and responsibilities. Accepts optional pre-fetched lookup data to avoid
   * duplicate requests when projects/subcontractors are already cached by React Query.
   */
  async getWithTradeItems(options: {
    cachedProjects?: any[];
    cachedSubcontractors?: any[];
  } = {}): Promise<{ items: any[]; count: number }> {
    const subcontractsResponse = await subcontractsApi.getAllSubcontracts({
      includes: 'subcontractTradeItems.tradeItem.trade,subcontractResponsibilities.responsibility,childSubcontracts',
    });

    // Build lookup maps from caller-provided cached data (no extra fetches)
    const projectMap = new Map((options.cachedProjects ?? []).map((p: any): [string, any] => [String(p.id), p]));
    const subcontractorMap = new Map((options.cachedSubcontractors ?? []).map((s: any): [string, any] => [String(s.id), s]));


    // Enrich subcontracts using the already-included nested data (no extra requests)
    const subcontractsWithItems = subcontractsResponse.items.map((subcontract: any) => {
      const project = projectMap.get(String(subcontract.projectId));
      const projectName = project?.name ?? subcontract.projectId;
      const projectCode = project?.code;
      const projectLocaton = project?.location;

      const subcontractorData = subcontractorMap.get(String(subcontract.subcontractorId));
      const subcontractorName = subcontractorData?.companyName
        || subcontractorData?.representativeName
        || subcontract.subcontractorId;

      const rawTradeItems = subcontract.subcontractTradeItems || [];
      const enrichedTradeItems = rawTradeItems.map((sti: any) => {
        const tradeItem = sti.tradeItem || {};
        const trade = tradeItem.trade || {};
        return {
          ...sti,
          tradeItems: {
            name: tradeItem.name,
            unit: tradeItem.unit,
            trades: {
              name: trade.name ?? 'Unknown Trade',
              category: trade.category ?? 'Unknown Trade',
            },
          },
        };
      });

      const rawResponsibilities = subcontract.subcontractResponsibilities || [];
      const responsibilities = rawResponsibilities.map((sr: any) => {
        return sr.responsibility?.name ?? sr.responsibilityId;
      });

      return {
        ...subcontract,
        projectName,
        projectCode,
        projectLocaton,
        subcontractorName,
        tradeItems: enrichedTradeItems,
        responsibilities,
      };
    });

    return { items: subcontractsWithItems, count: subcontractsResponse.count };
  }

  // getHighValueSubcontracts removed — alerts are now derived client-side from the shared ['subcontracts'] cache

  /**
   * Lightweight fetch: flat subcontract fields only, NO includes.
   * Used for dashboard first-paint (~10-20kB vs ~372kB with includes).
   * Enriches with project/subcontractor names from caller-provided cached data.
   */
  async getLightweight(options: {
    cachedProjects: any[];
    cachedSubcontractors: any[];
  }): Promise<{ items: any[]; count: number }> {
    const subcontractsResponse = await subcontractsApi.getAllSubcontracts(); // no includes

    const projectMap = new Map(options.cachedProjects.map((p: any): [string, any] => [String(p.id), p]));
    const subcontractorMap = new Map(options.cachedSubcontractors.map((s: any): [string, any] => [String(s.id), s]));

    const enriched = subcontractsResponse.items.map((subcontract: any) => {
      const project = projectMap.get(String(subcontract.projectId));
      const subcontractorData = subcontractorMap.get(String(subcontract.subcontractorId));

      return {
        ...subcontract,
        projectName: project?.name ?? subcontract.projectId,
        projectCode: project?.code,
        projectLocaton: project?.location,
        subcontractorName: subcontractorData?.companyName
          || subcontractorData?.representativeName
          || subcontract.subcontractorId,
      };
    });

    return { items: enriched, count: subcontractsResponse.count };
  }

  async create(item: CreateSubcontractRequest): Promise<Subcontract[]> {
    return subcontractsApi.createSubcontract(item);
  }

  async update(id: string, item: Partial<CreateSubcontractRequest>): Promise<Subcontract> {
    return subcontractsApi.updateSubcontract(id, item);
  }

  async delete(id: string): Promise<void> {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Subcontract',
      message: 'Are you sure you want to delete this subcontract? This action cannot be undone!'
    });
    if (!confirmed) return;
    await subcontractsApi.deleteSubcontract(id);
  }
}

export class SubcontractorService {
  async getAll(): Promise<{ items: Subcontractor[]; count: number }> {
    return subcontractsApi.getAllSubcontractors();
  }

  async getById(id: string): Promise<Subcontractor> {
    return subcontractsApi.getSubcontractorById(id);
  }

  async create(item: CreateSubcontractorRequest): Promise<Subcontractor> {
    return subcontractsApi.createSubcontractor(item);
  }

  async update(id: string, item: Partial<CreateSubcontractorRequest>): Promise<Subcontractor> {
    return subcontractsApi.updateSubcontractor(id, item);
  }

  async delete(id: string): Promise<void> {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Subcontractor',
      message: 'Are you sure you want to delete this subcontractor? This action cannot be undone!'
    });
    if (!confirmed) return;
    await subcontractsApi.deleteSubcontractor(id);
  }
}

export class SubcontractTradeItemService {
  async getBySubcontractId(subcontractId: string): Promise<SubcontractTradeItem[]> {
    const response = await subcontractsApi.getSubcontractTradeItems(subcontractId);
    return response.items;
  }

  async createMany(items: any[]): Promise<SubcontractTradeItem[]> {
    return Promise.all(items.map(item => subcontractsApi.createSubcontractTradeItem(item)));
  }

  async deleteBySubcontractId(subcontractId: string): Promise<void> {
    const items = await this.getBySubcontractId(subcontractId);
    await Promise.all(items.map(item => subcontractsApi.deleteSubcontractTradeItem(item.id)));
  }

  async delete(id: string): Promise<void> {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Trade Item',
      message: 'Are you sure you want to delete this trade item? This action cannot be undone!'
    });
    if (!confirmed) return;
    await subcontractsApi.deleteSubcontractTradeItem(id);
  }
}

export class SubcontractResponsibilityService {
  async getBySubcontractId(subcontractId: string) {
    const response = await subcontractsApi.getSubcontractResponsibilities(subcontractId);
    return response.items;
  }

  async deleteBySubcontractId(subcontractId: string): Promise<void> {
    const items = await this.getBySubcontractId(subcontractId);
    await Promise.all(items.map((item: any) => subcontractsApi.deleteSubcontractResponsibility(item.id)));
  }

  async createMany(responsibilities: any[]): Promise<any[]> {
    return Promise.all(responsibilities.map(item => subcontractsApi.createSubcontractResponsibility(item)));
  }

  async delete(id: string): Promise<void> {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Responsibility',
      message: 'Are you sure you want to delete this responsibility? This action cannot be undone!'
    });
    if (!confirmed) return;
    await subcontractsApi.deleteSubcontractResponsibility(id);
  }
}

export const subcontractService = new SubcontractService();
export const subcontractorService = new SubcontractorService();
export const subcontractTradeItemService = new SubcontractTradeItemService();
export const subcontractResponsibilityService = new SubcontractResponsibilityService();
