import { alertsApi, Alert, CreateAlertRequest, UpdateAlertRequest } from '@/api/alertsApi';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';

export class AlertService {
  async getAll(): Promise<{ items: Alert[]; count: number }> {
    try {
      const response = await alertsApi.getAll();
      console.log('AlertService.getAll() - Response from API:', response);
      return response;
    } catch (error) {
      console.error('Error fetching alerts from API:', error);
      return { items: [], count: 0 };
    }
  }

  async getById(id: string): Promise<Alert> {
    try {
      return await alertsApi.getById(id);
    } catch (error) {
      console.error('Error fetching alert:', error);
      throw error;
    }
  }

  async create(item: CreateAlertRequest): Promise<Alert> {
    try {
      const alerts = await alertsApi.create(item);
      return alerts[0];
    } catch (error) {
      console.error('Error creating alert:', error);
      throw error;
    }
  }

  async update(id: string, item: UpdateAlertRequest): Promise<Alert> {
    try {
      return await alertsApi.update(id, item);
    } catch (error) {
      console.error('Error updating alert:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    // Confirm deletion before proceeding
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Alert',
      message: 'Are you sure you want to delete this alert? This action cannot be undone!'
    });
    if (!confirmed) {
      console.log(`AlertService: deletion of alert ${id} was cancelled by user`);
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await alertsApi.delete(id);
      console.log(`AlertService: successfully deleted alert ${id}`);
      return { success: true, message: "Alert deleted successfully" };
    } catch (error: any) {
      console.error(`AlertService: failed to delete alert ${id}:`, error);
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete alert";
      return { success: false, message: errorMessage };
    }
  }

  async markAsRead(id: string): Promise<Alert> {
    try {
      return await alertsApi.markAsRead(id);
    } catch (error) {
      console.error('Error marking alert as read:', error);
      throw error;
    }
  }

  async dismiss(id: string): Promise<Alert> {
    try {
      return await alertsApi.dismiss(id);
    } catch (error) {
      console.error('Error dismissing alert:', error);
      throw error;
    }
  }
}

export const alertService = new AlertService();