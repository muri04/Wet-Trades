import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { AlertTriangle, Eye, Building2, FolderOpen } from 'lucide-react';
import { HighValueAlert } from '@/shared/hooks/useAlerts';
import { formatDistanceToNow } from 'date-fns';

interface AlertCardProps {
  alert: HighValueAlert;
}

export function AlertCard({ alert }: AlertCardProps) {
  const navigate = useNavigate();
  
  const timeAgo = alert.createdAt 
    ? formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })
    : '';

  const handleViewDetails = () => {
    navigate(`/subcontracts/${alert.id}`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className="border-l-4 border-l-destructive">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <CardTitle className="text-base font-semibold">
              {alert.contractNumber}
            </CardTitle>
          </div>
          <Badge variant="destructive" className="text-xs">
            High Value
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">
              {alert.addendumCount > 0 ? 'Total Value (with Addendums)' : 'Total Value'}
            </p>
            <p className="font-semibold text-destructive text-lg">
              {formatCurrency(alert.aggregatedTotalValue || alert.totalValue)}
            </p>
            {alert.addendumCount > 0 && (
              <p className="text-xs text-muted-foreground">
                Base: {formatCurrency(alert.totalValue)} + {alert.addendumCount} addendum{alert.addendumCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Threshold</p>
            <p className="font-medium">
              {formatCurrency(alert.thresholdAmount)}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="h-4 w-4" />
            <span>{alert.subcontractorName}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FolderOpen className="h-4 w-4" />
            <span>{alert.projectName}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          {timeAgo && (
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleViewDetails}
            className="gap-2"
          >
            <Eye className="h-4 w-4" />
            View Subcontract
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
