import React from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useRealtime } from '@/shared/contexts/RealtimeContext';
import { cn } from '@/lib/utils';

interface DataSyncIndicatorProps {
  table?: string;
  lastSync?: Date;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function DataSyncIndicator({ 
  table, 
  lastSync, 
  onRefresh, 
  isRefreshing = false 
}: DataSyncIndicatorProps) {
  const { isConnected } = useRealtime();

  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="flex items-center gap-1">
        {isConnected ? (
          <Wifi className="h-3 w-3 text-green-600" />
        ) : (
          <WifiOff className="h-3 w-3 text-red-600" />
        )}
        <Badge 
          variant="outline" 
          className={cn(
            "text-xs",
            isConnected ? "border-green-200 text-green-700" : "border-red-200 text-red-700"
          )}
        >
          {isConnected ? "Synced" : "Offline"}
        </Badge>
      </div>

      {lastSync && (
        <span className="text-xs text-muted-foreground">
          Last updated: {lastSync.toLocaleTimeString()}
        </span>
      )}

      {onRefresh && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-6 px-2"
        >
          <RefreshCw className={cn(
            "h-3 w-3",
            isRefreshing && "animate-spin"
          )} />
        </Button>
      )}
    </div>
  );
}