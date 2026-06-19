import React, { useState } from 'react';
import DeleteConfirmationModal from '@/shared/components/DeleteConfirmationModal';

interface UseConfirmDeleteOptions {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

interface ConfirmDeleteResult {
  confirm: (options?: UseConfirmDeleteOptions) => Promise<boolean>;
  ConfirmDialog: React.ComponentType;
  isOpen: boolean;
}

/**
 * Hook for handling delete confirmations with a consistent dialog interface.
 * Provides a promise-based confirmation that can be awaited in async functions.
 */
export function useConfirmDelete(): ConfirmDeleteResult {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<UseConfirmDeleteOptions>({});
  const [resolver, setResolver] = useState<((value: boolean) => void) | null>(null);

  const confirm = (customOptions: UseConfirmDeleteOptions = {}): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions({
        title: 'Are you sure?',
        message: 'Are you sure you want to delete this item? This action cannot be undone!',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        ...customOptions,
      });
      setResolver(() => resolve);
      setIsOpen(true);
    });
  };

  const handleConfirm = () => {
    setIsOpen(false);
    if (resolver) {
      resolver(true);
      setResolver(null);
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    if (resolver) {
      resolver(false);
      setResolver(null);
    }
  };

  const ConfirmDialog: React.FC = () => (
    <DeleteConfirmationModal
      isOpen={isOpen}
      title={options.title || "Confirm Delete"}
      message={options.message || "Are you sure you want to delete this item? This action cannot be undone!"}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return {
    confirm,
    ConfirmDialog,
    isOpen,
  };
}

/**
 * Utility function to wrap delete operations with confirmation.
 * Can be used as a decorator for existing delete functions.
 */
export function withDeleteConfirmation<T extends any[]>(
  deleteFunction: (...args: T) => Promise<void>,
  options?: UseConfirmDeleteOptions
) {
  return async (...args: T): Promise<void> => {
    const confirmed = window.confirm(
      options?.message || 'Are you sure you want to delete this item? This action cannot be undone!'
    );
    
    if (!confirmed) {
      return;
    }

    return deleteFunction(...args);
  };
}