import { responsibilitiesApi, UpdateResponsibilityRequest } from '@/api/responsibilitiesApi';
import { logger } from '@/shared/utils/logger';
import {
  Responsibility,
  CreateResponsibilityRequest,
} from "@/types/responsibility";
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';
export class ResponsibilityService {
  async getAll(): Promise<{ items: Responsibility[]; count: number }> {
    const response = await responsibilitiesApi.getAll();
    return { items: response.items, count: response.count };
  }

  async getById(id: string): Promise<Responsibility> {
    const Responsibility = await responsibilitiesApi.getById(id);
    return Responsibility;
  }

  async create(item: CreateResponsibilityRequest | CreateResponsibilityRequest[]): Promise<Responsibility[]> {
    const Responsibilities = await responsibilitiesApi.create(item);
    return Responsibilities;
  }

  async update(id: string, item: UpdateResponsibilityRequest): Promise<Responsibility> {
    try {
      return await responsibilitiesApi.update(id, item);
    } catch (error) {
      logger.error('Error updating responsibility', error);
      throw error;
    }
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    // Confirm deletion before proceeding
    const confirmed = await deleteConfirmationService.confirm({
      title: "Delete Responsibility",
      message: "Are you sure you want to delete this responsibility? This action cannot be undone!"
    });
    
    if (!confirmed) {
      
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await responsibilitiesApi.delete(id);
      
      return { success: true, message: "Responsibility deleted successfully" };
    } catch (error: any) {
      logger.error(`Failed to delete responsibility ${id}`, error);
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete responsibility";
      return { success: false, message: errorMessage };
    }
  }

  async search(query: string): Promise<{ items: Responsibility[]; count: number }> {
    try {
      const response = await responsibilitiesApi.search(query);
      return response;
    } catch (error) {
      logger.error('Error searching responsibilities', error);
      return { items: [], count: 0 };
    }
  }
}

export const responsibilityService = new ResponsibilityService();