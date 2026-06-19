// Subcontract responsibility service stub - will be implemented with REST API
export class SubcontractResponsibilityService {
  async getBySubcontractId(subcontractId: string) {
    console.log('SubcontractResponsibilityService: getBySubcontractId() - will be implemented with REST API');
    return [];
  }

  async deleteBySubcontractId(subcontractId: string) {
    console.log('SubcontractResponsibilityService: deleteBySubcontractId() - will be implemented with REST API');
  }

  async createMany(responsibilities: any[]) {
    console.log('SubcontractResponsibilityService: createMany() - will be implemented with REST API');
    return [];
  }
}

export const subcontractResponsibilityService = new SubcontractResponsibilityService();