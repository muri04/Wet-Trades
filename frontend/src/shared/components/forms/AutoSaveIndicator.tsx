import React from 'react';
import { Check, Loader2, AlertCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'pending';

interface AutoSaveIndicatorProps {
  status: AutoSaveStatus;
  lastSaved?: Date;
  error?: string;
  className?: string;
}

export function AutoSaveIndicator({ 
  status, 
  lastSaved, 
  error, 
  className 
}: AutoSaveIndicatorProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'saving':
        return {
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          text: 'Saving...',
          textColor: 'text-blue-600'
        };
      case 'saved':
        return {
          icon: <Check className="h-4 w-4" />,
          text: lastSaved ? `Saved ${formatRelativeTime(lastSaved)}` : 'Saved',
          textColor: 'text-green-600'
        };
      case 'error':
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          text: error || 'Save failed',
          textColor: 'text-red-600'
        };
      case 'pending':
        return {
          icon: <Clock className="h-4 w-4" />,
          text: 'Changes pending...',
          textColor: 'text-amber-600'
        };
      default:
        return null;
    }
  };

  const config = getStatusConfig();
  
  if (!config || status === 'idle') return null;

  return (
    <div className={cn(
      'flex items-center gap-2 text-xs transition-all duration-200',
      config.textColor,
      className
    )}>
      {config.icon}
      <span>{config.text}</span>
    </div>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else {
    return date.toLocaleDateString();
  }
}