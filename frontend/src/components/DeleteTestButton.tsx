import React from 'react';
import { deleteConfirmationService } from '../shared/contexts/DeleteConfirmationContext';

interface DeleteTestButtonProps {
  children: React.ReactNode;
  title?: string;
  message?: string;
  onConfirm?: () => void;
}

/**
 * Test button component to demonstrate the delete confirmation modal
 * This can be used anywhere in the app to test the confirmation system
 */
export const DeleteTestButton: React.FC<DeleteTestButtonProps> = ({
  children,
  title = "Test Delete",
  message = "This is a test delete operation. No actual data will be deleted.",
  onConfirm
}) => {
  const handleClick = async () => {
    try {
      const confirmed = await deleteConfirmationService.confirm({
        title,
        message
      });

      if (confirmed) {
        console.log('✅ Delete confirmed!');
        onConfirm?.();
      } else {
        console.log('❌ Delete cancelled.');
      }
    } catch (error) {
      console.error('Error with confirmation:', error);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors"
    >
      {children}
    </button>
  );
};

export default DeleteTestButton;