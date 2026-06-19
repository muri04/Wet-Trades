import { useEffect, useRef } from 'react';
import { useDebounce } from '../core/useDebounce';

interface UseFormPersistenceProps<T> {
  key: string;
  data: T;
  enabled?: boolean;
  debounceMs?: number;
  storageType?: 'localStorage' | 'sessionStorage';
  onRestore?: (data: T) => void;
}

export function useFormPersistence<T>({
  key,
  data,
  enabled = true,
  debounceMs = 1000,
  storageType = 'localStorage',
  onRestore
}: UseFormPersistenceProps<T>) {
  const storage = storageType === 'localStorage' ? localStorage : sessionStorage;
  const isInitializedRef = useRef(false);
  const debouncedData = useDebounce(data, debounceMs);

  // Restore data on mount
  useEffect(() => {
    if (!enabled || isInitializedRef.current) return;

    try {
      const savedData = storage.getItem(key);
      if (savedData && onRestore) {
        const parsed = JSON.parse(savedData);
        onRestore(parsed);
      }
    } catch (error) {
      console.warn('Failed to restore form data:', error);
    }

    isInitializedRef.current = true;
  }, [key, enabled, storage, onRestore]);

  // Save data when it changes (debounced)
  useEffect(() => {
    if (!enabled || !isInitializedRef.current) return;

    try {
      storage.setItem(key, JSON.stringify(debouncedData));
    } catch (error) {
      console.warn('Failed to persist form data:', error);
    }
  }, [key, debouncedData, enabled, storage]);

  const clearPersistedData = () => {
    try {
      storage.removeItem(key);
    } catch (error) {
      console.warn('Failed to clear persisted data:', error);
    }
  };

  const getPersistedData = (): T | null => {
    try {
      const savedData = storage.getItem(key);
      return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
      console.warn('Failed to get persisted data:', error);
      return null;
    }
  };

  return {
    clearPersistedData,
    getPersistedData
  };
}