import { useEffect, useRef, useState } from 'react';

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'pending';

interface UseAutoSaveProps<T> {
  data: T;
  onSave: (data: T) => Promise<void>;
  delay?: number;
  enabled?: boolean;
  isEqual?: (a: T, b: T) => boolean;
}

export function useAutoSave<T>({
  data,
  onSave,
  delay = 2000,
  enabled = true,
  isEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b)
}: UseAutoSaveProps<T>) {
  const [status, setStatus] = useState<AutoSaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState<Date>();
  const [error, setError] = useState<string>();
  
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedDataRef = useRef<T>(data);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Check if data has changed
    const hasChanged = !isEqual(data, lastSavedDataRef.current);
    
    if (!hasChanged) {
      setStatus('idle');
      return;
    }

    // Set pending status
    setStatus('pending');
    setError(undefined);

    // Schedule save
    timeoutRef.current = setTimeout(async () => {
      if (!isMountedRef.current) return;

      setStatus('saving');
      
      try {
        await onSave(data);
        
        if (isMountedRef.current) {
          lastSavedDataRef.current = data;
          setStatus('saved');
          setLastSaved(new Date());
          setError(undefined);
          
          // Reset to idle after showing saved status
          setTimeout(() => {
            if (isMountedRef.current) {
              setStatus('idle');
            }
          }, 2000);
        }
      } catch (err) {
        if (isMountedRef.current) {
          const errorMessage = err instanceof Error ? err.message : 'Save failed';
          setStatus('error');
          setError(errorMessage);
        }
      }
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, onSave, delay, enabled, isEqual]);

  const saveNow = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setStatus('saving');
    setError(undefined);

    try {
      await onSave(data);
      lastSavedDataRef.current = data;
      setStatus('saved');
      setLastSaved(new Date());
      setError(undefined);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Save failed';
      setStatus('error');
      setError(errorMessage);
      throw err;
    }
  };

  const reset = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setStatus('idle');
    setError(undefined);
    lastSavedDataRef.current = data;
  };

  return {
    status,
    lastSaved,
    error,
    saveNow,
    reset,
    isAutoSaving: status === 'saving' || status === 'pending'
  };
}