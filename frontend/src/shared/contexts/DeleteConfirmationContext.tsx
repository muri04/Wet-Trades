import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import DeleteConfirmationModal from '@/shared/components/DeleteConfirmationModal';

interface DeleteConfirmationContextType {
  showDeleteConfirmation: (options: {
    title?: string;
    message: string;
    onConfirm: () => void;
  }) => void;
}

const DeleteConfirmationContext = createContext<DeleteConfirmationContextType | undefined>(undefined);

interface DeleteConfirmationProviderProps {
  children: ReactNode;
}

export function DeleteConfirmationProvider({ children }: DeleteConfirmationProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [modalProps, setModalProps] = useState<{
    title?: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
  } | null>(null);

  const showDeleteConfirmation = (options: {
    title?: string;
    message: string;
    onConfirm: () => void;
  }) => {
    setModalProps({
      ...options,
      onCancel: () => {
        setIsOpen(false);
        setModalProps(null);
      }
    });
    setIsOpen(true);
  };

  // Connect the service to this provider
  useEffect(() => {
    deleteConfirmationService.setHandler((options) => {
      setModalProps(options);
      setIsOpen(true);
    });
  }, []);

  const handleConfirm = () => {
    if (modalProps) {
      modalProps.onConfirm();
    }
    setIsOpen(false);
    setModalProps(null);
  };

  const handleCancel = () => {
    if (modalProps) {
      modalProps.onCancel();
    }
    setIsOpen(false);
    setModalProps(null);
  };

  return (
    <DeleteConfirmationContext.Provider value={{ showDeleteConfirmation }}>
      {children}
      {modalProps && (
        <DeleteConfirmationModal
          isOpen={isOpen}
          title={modalProps.title}
          message={modalProps.message}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </DeleteConfirmationContext.Provider>
  );
}

export function useDeleteConfirmation() {
  const context = useContext(DeleteConfirmationContext);
  if (context === undefined) {
    throw new Error('useDeleteConfirmation must be used within a DeleteConfirmationProvider');
  }
  return context;
}

// For non-React contexts (services), we'll create a global confirmation handler
class DeleteConfirmationService {
  private static instance: DeleteConfirmationService;
  private showConfirmationHandler: ((options: { 
    title?: string; 
    message: string; 
    onConfirm: () => void;
    onCancel: () => void;
  }) => void) | null = null;

  static getInstance(): DeleteConfirmationService {
    if (!DeleteConfirmationService.instance) {
      DeleteConfirmationService.instance = new DeleteConfirmationService();
    }
    return DeleteConfirmationService.instance;
  }

  setHandler(handler: (options: { 
    title?: string; 
    message: string; 
    onConfirm: () => void;
    onCancel: () => void;
  }) => void) {
    this.showConfirmationHandler = handler;
  }

  async confirm(options: { title?: string; message: string }): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.showConfirmationHandler) {
        this.showConfirmationHandler({
          ...options,
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false)
        });
      } else {
        // Fallback to window.confirm if no handler is set
        resolve(window.confirm(options.message));
      }
    });
  }
}

export const deleteConfirmationService = DeleteConfirmationService.getInstance();