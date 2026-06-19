import { subcontractorsApi, UpdateSubcontractorRequest } from '@/api/subcontractorsApi';
import { Subcontractor, CreateSubcontractorRequest } from '@/types/subcontractor';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';
import { logger } from '@/shared/utils/logger';

export class SubcontractorService {
  async getAll(): Promise<{ items: Subcontractor[]; count: number }> {
    const response = await subcontractorsApi.getAll();
    return { items: response.items, count: response.count };
  }

  async getById(id: string): Promise<Subcontractor> {
    return subcontractorsApi.getById(id);
  }

  async create(data: CreateSubcontractorRequest): Promise<Subcontractor[]> {
    return subcontractorsApi.create(data);
  }

  async update(id: string, data: UpdateSubcontractorRequest): Promise<Subcontractor> {
    if (!id || !data) {
      throw new Error('Missing required update parameters');
    }

    logger.debug('Updating subcontractor', { context: 'SubcontractorService.update', id });

    const updatedSubcontractor = await subcontractorsApi.update(id, {
      companyName: data.companyName,
      representativeName: data.representativeName,
      email: data.email,
      phone: data.phone,
      commercialRegistration: data.commercialRegistration,
      taxCardNo: data.taxCardNo,
    });

    logger.debug('Subcontractor updated successfully', { context: 'SubcontractorService', id });

    return updatedSubcontractor;
  }

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Subcontractor',
      message: 'Are you sure you want to delete this subcontractor? This action cannot be undone!'
    });

    if (!confirmed) {
      logger.debug('Subcontractor deletion cancelled by user', { context: 'SubcontractorService', id });
      return { success: false, message: "Operation cancelled by user" };
    }

    try {
      await subcontractorsApi.delete(id);
      logger.debug('Subcontractor deleted successfully', { context: 'SubcontractorService', id });
      return { success: true, message: "Subcontractor deleted successfully" };
    } catch (error: any) {
      logger.error('Failed to delete subcontractor', error, { context: 'SubcontractorService.delete', id });
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete subcontractor";
      return { success: false, message: errorMessage };
    }
  }

  async search(query: string): Promise<{ items: Subcontractor[]; count: number }> {
    return subcontractorsApi.search(query);
  }
}

export const subcontractorService = new SubcontractorService();