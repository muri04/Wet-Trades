import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { AlertTriangle, ArrowRight, Eye } from 'lucide-react';
import type { HighValueAlert } from '@/api/dashboardApi';

interface DashboardAlertsProps {
  alerts: HighValueAlert[];
}

export function DashboardAlerts({ alerts }: DashboardAlertsProps) {
  const navigate = useNavigate();
  const count = alerts.length;

  if (count === 0) {
    return null;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const recentAlerts = alerts.slice(0, 3);

  return (
    <Card className="border-l-4 border-l-destructive">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-base">High Value Contracts</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/alerts')}
            className="gap-1 text-xs"
          >
            View All ({count})
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentAlerts.map((alert) => (
          <div
            key={alert.id}
            className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">
                {alert.contractNumber}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {alert.subcontractorName}
              </p>
              <p className="text-sm font-semibold text-destructive">
                {formatCurrency(alert.aggregatedTotalValue)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/subcontracts/${alert.id}`)}
              className="shrink-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        ))}
        
        {count > 3 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/alerts')}
            className="w-full"
          >
            View {count - 3} more contracts
          </Button>
        )}
      </CardContent>
    </Card>
  );
}