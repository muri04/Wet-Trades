import { useEffect, useState } from 'react';

interface UseRealtimeSubscriptionOptions {
  table: string;
  filter?: string;
  onInsert?: (payload: any) => void;
  onUpdate?: (payload: any) => void;
  onDelete?: (payload: any) => void;
}

export function useRealtimeSubscription({
  table,
  filter,
  onInsert,
  onUpdate,
  onDelete
}: UseRealtimeSubscriptionOptions) {
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    setIsSubscribed(true);
    return () => { setIsSubscribed(false); };
  }, [table, filter, onInsert, onUpdate, onDelete]);

  return { isSubscribed };
}