import { apiService } from './apiService';
import {
  normalizeListResponse,
  normalizeItemResponse,
  normalizeMutationResponse,
  validateMutationSuccess,
} from './utils/responseNormalizer';

export interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  projectId?: number | null;
  subcontractorId?: number | null;
  subcontractId?: number | null;
  totalAmount?: number | null;
  thresholdAmount?: number | null;
  isRead: boolean;
  isDismissed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAlertRequest {
  type: string;
  title: string;
  message: string;
  projectId?: number | null;
  subcontractorId?: number | null;
  subcontractId?: number | null;
  totalAmount?: number | null;
  thresholdAmount?: number | null;
  isRead?: boolean;
  isDismissed?: boolean;
}

export interface UpdateAlertRequest extends Partial<CreateAlertRequest> {
  isRead?: boolean;
  isDismissed?: boolean;
}

class AlertsApi {
  private readonly endpoint = '/Alert';

  async getAll(): Promise<{ items: Alert[]; count: number }> {
    const response = await apiService.get<unknown>(this.endpoint);
    const normalized = normalizeListResponse<Alert>(response, {
      context: 'AlertsApi.getAll',
    });
    return { items: normalized.items, count: normalized.count };
  }

  async getById(id: string): Promise<Alert> {
    const response = await apiService.get<unknown>(`${this.endpoint}/${id}`);
    const normalized = normalizeItemResponse<Alert>(response, {
      context: 'AlertsApi.getById',
      throwOnEmpty: true,
    });
    
    if (!normalized.found || !normalized.item) {
      throw new Error(`Alert with ID ${id} not found`);
    }
    
    return normalized.item;
  }

  async create(alertData: CreateAlertRequest | CreateAlertRequest[]): Promise<Alert[]> {
    const dataToSend = Array.isArray(alertData) ? alertData : [alertData];
    const response = await apiService.post<unknown>(this.endpoint, dataToSend);

    const normalized = normalizeMutationResponse(response, {
      context: 'AlertsApi.create',
    });

    if (!normalized.success) {
      throw new Error('Alert creation failed');
    }

    const createdItems = normalizeListResponse<Alert>(normalized.data ?? response, {
      context: 'AlertsApi.create',
    });

    return createdItems.items;
  }

  async createSingle(item: CreateAlertRequest): Promise<Alert> {
    const alerts = await this.create([item]);
    if (alerts.length === 0) {
      throw new Error('Failed to create alert: no items returned');
    }
    return alerts[0];
  }

  async update(id: string, alertData: UpdateAlertRequest): Promise<Alert> {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      throw new Error(`Invalid alert ID: ${id}`);
    }

    const dataToSend = [{ id: numericId, ...alertData }];

    const response = await apiService.put<unknown>(
      `${this.endpoint}?retFull=false`,
      dataToSend
    );

    const normalized = normalizeMutationResponse(response, {
      context: 'AlertsApi.update',
    });

    if (normalized.ids.length > 0) {
      validateMutationSuccess(normalized, [numericId], 'AlertsApi.update');
    } else if (!normalized.success) {
      throw new Error('Update failed');
    }

    return {
      id,
      type: alertData.type ?? '',
      title: alertData.title ?? '',
      message: alertData.message ?? '',
      projectId: alertData.projectId ?? null,
      subcontractorId: alertData.subcontractorId ?? null,
      totalAmount: alertData.totalAmount ?? null,
      thresholdAmount: alertData.thresholdAmount ?? null,
      isRead: alertData.isRead ?? false,
      isDismissed: alertData.isDismissed ?? false,
      createdAt: '',
      updatedAt: new Date().toISOString()
    };
  }

  async delete(id: string): Promise<void> {
    await apiService.delete<unknown>(`${this.endpoint}?IDs=${id}`);
  }

  async markAsRead(id: string): Promise<Alert> {
    return this.update(id, { isRead: true });
  }

  async dismiss(id: string): Promise<Alert> {
    return this.update(id, { isDismissed: true });
  }
}

export const alertsApi = new AlertsApi();
