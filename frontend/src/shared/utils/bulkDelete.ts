/**
 * Utility functions for handling bulk delete operations with confirmation
 */

/**
 * Performs bulk delete with a single confirmation dialog
 * @param items Array of items to delete
 * @param deleteFunction Function that performs the actual delete (should not have its own confirmation)
 * @param itemType Type of items being deleted (for confirmation message)
 */
export async function bulkDeleteWithConfirmation<T>(
  items: T[],
  deleteFunction: (item: T) => Promise<void>,
  itemType: string = 'items'
): Promise<void> {
  if (items.length === 0) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete ${items.length} ${itemType}? This action cannot be undone!`
  );
  
  if (!confirmed) {
    console.log(`Bulk deletion of ${items.length} ${itemType} was cancelled by user`);
    return;
  }

  // Execute all deletions
  await Promise.all(items.map(deleteFunction));
}

/**
 * Creates a delete function that bypasses confirmation (for use in bulk operations)
 */
export function createUnconfirmedDeleteFunction(
  confirmedDeleteFunction: (id: string) => Promise<void>
) {
  return async (id: string): Promise<void> => {
    // This temporarily disables confirmation by directly calling the underlying API
    // Note: This is a simplified approach - in practice, you might want to pass a flag
    // to the delete function to bypass confirmation
    return confirmedDeleteFunction(id);
  };
}