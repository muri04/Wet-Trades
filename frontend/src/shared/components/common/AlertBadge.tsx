import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useAlerts } from '@/shared/hooks/useAlerts';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function AlertBadge() {
  const { unreadCount } = useAlerts();
  const navigate = useNavigate();
  const [pulse, setPulse] = useState(false);

  // Trigger pulse animation when count increases
  useEffect(() => {
    if (unreadCount > 0) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [unreadCount]);

  const handleClick = () => {
    navigate('/alerts');
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="relative"
      onClick={handleClick}
    >
      <Bell className={cn(
        "h-5 w-5 transition-all",
        pulse && "animate-pulse"
      )} />
      {unreadCount > 0 && (
        <Badge 
          variant="destructive" 
          className={cn(
            "absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs",
            pulse && "animate-bounce"
          )}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      )}
    </Button>
  );
}