import api from '@/lib/api';
import { AxiosResponse } from 'axios';
import { buildDedupeKey, deduplicateRequest } from '@/lib/api/requestDeduplicator';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class ApiService {
  static async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    const key = buildDedupeKey('GET', endpoint, params);
    return deduplicateRequest(key, async () => {
      const response: AxiosResponse<T> = await api.get(endpoint, { params });
      return response.data;
    });
  }

  static async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const response: AxiosResponse<T> = await api.post(endpoint, data);
    return response.data;
  }

  static async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const response: AxiosResponse<T> = await api.put(endpoint, data);
    return response.data;
  }

  static async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    const response: AxiosResponse<T> = await api.patch(endpoint, data);
    return response.data;
  }

  static async delete<T>(endpoint: string): Promise<T> {
    const response: AxiosResponse<T> = await api.delete(endpoint);
    return response.data;
  }

  static async upload<T>(endpoint: string, file: File, additionalData?: Record<string, unknown>): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const response: AxiosResponse<T> = await api.post(endpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }
}

export default ApiService;
export const apiService = ApiService;
