import { useState } from 'react';

interface UseTableSelectionProps<T> {
  data: T[];
  getId: (item: T) => string;
  onBulkAction?: (ids: string[]) => void;
}

export function useTableSelection<T>({ data, getId, onBulkAction }: UseTableSelectionProps<T>) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const allSelected = data.length > 0 && data.every(item => selectedIds.has(getId(item)));
  const someSelected = selectedIds.size > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.map(getId)));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectMultiple = (ids: string[]) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      ids.forEach(id => newSet.add(id));
      return newSet;
    });
  };

  const deselectMultiple = (ids: string[]) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      ids.forEach(id => newSet.delete(id));
      return newSet;
    });
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const getSelectedItems = () => {
    return data.filter(item => selectedIds.has(getId(item)));
  };

  const handleBulkAction = () => {
    if (onBulkAction && selectedIds.size > 0) {
      onBulkAction(Array.from(selectedIds));
      clearSelection();
    }
  };

  return {
    selectedIds,
    allSelected,
    someSelected,
    selectedCount: selectedIds.size,
    toggleAll,
    toggleOne,
    selectMultiple,
    deselectMultiple,
    clearSelection,
    getSelectedItems,
    handleBulkAction,
    setSelectedIds
  };
}