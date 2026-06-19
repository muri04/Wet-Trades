// Estimate service stub - will be implemented with REST API
export class EstimateService {
  async getEstimates() {
    console.log('EstimateService: getEstimates() - will be implemented with REST API');
    return { data: [], error: null };
  }

  async createEstimate(estimate: any) {
    console.log('EstimateService: createEstimate() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async updateEstimate(id: string, estimate: any) {
    console.log('EstimateService: updateEstimate() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async deleteEstimate(id: string) {
    console.log('EstimateService: deleteEstimate() - will be implemented with REST API');
    return { data: null, error: null };
  }
}

export const estimateService = new EstimateService();