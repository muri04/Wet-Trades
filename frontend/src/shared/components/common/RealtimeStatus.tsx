import { Badge } from '@/components/ui/badge';

export function RealtimeStatus() {
  // Disabled realtime status since we're using REST API now
  // This component is kept for compatibility but shows static status
  
  return (
    <Badge variant="outline" className="text-muted-foreground">
      REST API
    </Badge>
  );
}