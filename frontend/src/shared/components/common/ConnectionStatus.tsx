import React from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/components/ui/tooltip';
import { useRealtime } from '@/shared/contexts/RealtimeContext';
import { cn } from '@/lib/utils';

export function ConnectionStatus() {
  const { isConnected } = useRealtime();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2">
            <div className={cn(
              "h-2 w-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500",
              isConnected && "animate-pulse"
            )} />
            <Badge 
              variant={isConnected ? "default" : "destructive"}
              className="text-xs"
            >
              {isConnected ? "Live" : "Offline"}
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {isConnected 
              ? "Real-time connection active" 
              : "Real-time connection lost"
            }
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}