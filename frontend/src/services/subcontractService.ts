import { BaseService } from './base/BaseService';
import { apiService } from './apiService';
import { Subcontract, SubcontractInsert, SubcontractUpdate } from './types';

export class SubcontractService extends BaseService<Subcontract, SubcontractInsert, SubcontractUpdate> {
  constructor() {
    super('subcontracts');
  }

  async getWithDetails(id: string) {
    const response = await apiService.get<{ data: any }>(`Subcontracts/${id}/details`);
    return response.data;
  }

  async getWithTradeItems() {
    const response = await apiService.get<{ data: any[] }>('Subcontracts/with-trade-items');
    return response.data || [];
  }
}

export const subcontractService = new SubcontractService();