// Alert service stub - will be implemented with REST API
export class AlertService {
  async getAlerts() {
    console.log('AlertService: getAlerts() - will be implemented with REST API');
    return { data: [], error: null };
  }

  async createAlert(alert: any) {
    console.log('AlertService: createAlert() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async updateAlert(id: string, alert: any) {
    console.log('AlertService: updateAlert() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async deleteAlert(id: string) {
    console.log('AlertService: deleteAlert() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async getWithDetails() {
    console.log('AlertService: getWithDetails() - will be implemented with REST API');
    return { data: [], error: null };
  }

  async getUnreadCount() {
    console.log('AlertService: getUnreadCount() - will be implemented with REST API');
    return { data: 0, error: null };
  }

  async markAsRead(id: string) {
    console.log('AlertService: markAsRead() - will be implemented with REST API');
    return { data: null, error: null };
  }
}

export const alertService = new AlertService();