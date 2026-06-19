// Subcontract trade item service stub - will be implemented with REST API
export class SubcontractTradeItemService {
  async getBySubcontractId(subcontractId: string) {
    console.log('SubcontractTradeItemService: getBySubcontractId() - will be implemented with REST API');
    return [];
  }

  async createMany(items: any[]) {
    console.log('SubcontractTradeItemService: createMany() - will be implemented with REST API');
    return [];
  }

  async deleteBySubcontractId(subcontractId: string) {
    console.log('SubcontractTradeItemService: deleteBySubcontractId() - will be implemented with REST API');
  }
}

export const subcontractTradeItemService = new SubcontractTradeItemService();