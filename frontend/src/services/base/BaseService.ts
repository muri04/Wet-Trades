import { apiService } from '../apiService';

export abstract class BaseService<T, TInsert, TUpdate> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  async getAll(): Promise<{ items: T[]; count: number }> {
    const response = await apiService.get<T[]>(`${this.tableName}`);
    return {
      items: response || [],
      count: response?.length || 0
    };
  }

  async getById(id: string): Promise<T | null> {
    const response = await apiService.get<T>(`${this.tableName}/${id}`);
    return response || null;
  }

  async create(item: TInsert): Promise<T> {
    const response = await apiService.post<T>(`${this.tableName}`, item);
    return response;
  }

  async update(id: string, item: TUpdate): Promise<T> {
    const response = await apiService.put<T>(`${this.tableName}/${id}`, item);
    return response;
  }

  async delete(id: string, skipConfirmation: boolean = false): Promise<void> {
    // Confirm deletion before proceeding (unless skipped for bulk operations)
    if (!skipConfirmation) {
      const confirmed = window.confirm('Are you sure you want to delete this item? This action cannot be undone!');
      if (!confirmed) {
        return;
      }
    }

    try {
      await apiService.delete(`${this.tableName}/${id}`);
    } catch (error) {
      console.error(`BaseService[${this.tableName}]: failed to delete item ${id}:`, error);
      throw error;
    }
  }
}
