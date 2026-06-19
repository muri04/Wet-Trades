/**
 * Centralized toast notification service
 * Provides consistent API for displaying toast messages across the application
 */

import { toast } from '@/hooks/use-toast';

export const toastService = {
  /**
   * Display a success toast
   */
  success: (title: string, description?: string) => {
    toast({ title, description });
  },

  /**
   * Display an error toast
   */
  error: (title: string, description?: string) => {
    toast({ title, description, variant: 'destructive' });
  },

  /**
   * Display a warning toast
   */
  warning: (title: string, description?: string) => {
    toast({ 
      title, 
      description, 
      variant: 'default',
      className: 'border-yellow-500'
    });
  },

  /**
   * Display an info toast
   */
  info: (title: string, description?: string) => {
    toast({ title, description });
  },

  /**
   * Pre-defined message: Entity created successfully
   */
  created: (entity: string) => {
    toastService.success(`${entity} created`, 'Created successfully');
  },

  /**
   * Pre-defined message: Entity updated successfully
   */
  updated: (entity: string) => {
    toastService.success(`${entity} updated`, 'Updated successfully');
  },

  /**
   * Pre-defined message: Entity deleted successfully
   */
  deleted: (entity: string) => {
    toastService.success(`${entity} deleted`, 'Deleted successfully');
  },

  /**
   * Handle API errors with consistent formatting
   */
  apiError: (error: any) => {
    const message = error?.message || error?.response?.data?.message || 'An unexpected error occurred';
    toastService.error('Error', message);
  },
};
