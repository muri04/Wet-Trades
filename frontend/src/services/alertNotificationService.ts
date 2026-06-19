// Alert notification service stub - will be implemented with REST API
export class AlertNotificationService {
  async sendNotification(notification: any) {
    console.log('AlertNotificationService: sendNotification() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async subscribeToAlerts(callback: (alert: any) => void) {
    console.log('AlertNotificationService: subscribeToAlerts() - will be implemented with REST API');
    return () => {}; // Unsubscribe function
  }

  async startListening() {
    console.log('AlertNotificationService: startListening() - will be implemented with REST API');
  }

  async stopListening() {
    console.log('AlertNotificationService: stopListening() - will be implemented with REST API');
  }
}

export const alertNotificationService = new AlertNotificationService();