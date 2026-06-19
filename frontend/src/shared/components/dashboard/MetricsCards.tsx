import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Building, 
  FileText, 
  Users, 
  DollarSign,
  Wrench,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DashboardKpis } from '@/api/dashboardApi';

interface MetricCard {
  title: string;
  value: string | number;
  change?: { value: number; type: 'increase' | 'decrease' };
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}

function formatCurrency(value: number): string {
  if (value >= 1000000) return `EGP ${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `EGP ${(value / 1000).toFixed(0)}K`;
  return `EGP ${value.toFixed(0)}`;
}

interface MetricsCardsProps {
  kpis: DashboardKpis;
}

export function MetricsCards({ kpis }: MetricsCardsProps) {
  const metricsData: MetricCard[] = [
    {
      title: 'Active Projects',
      value: kpis.activeProjects,
      icon: Building,
      description: `${kpis.activeProjects} total projects`,
    },
    {
      title: 'Total Subcontracts',
      value: kpis.totalSubcontracts,
      icon: FileText,
      description: `${kpis.pendingSubcontracts} pending, ${kpis.activeSubcontracts} active`,
    },
    {
      title: 'Subcontractors',
      value: kpis.totalSubcontractors,
      icon: Users,
      description: `${kpis.activeSubcontractors} active, ${kpis.inactiveSubcontractors} inactive`,
    },
    {
      title: 'Total Contract Value',
      value: formatCurrency(kpis.totalContractValue),
      icon: DollarSign,
      description: 'Sum of all subcontracts',
    },
    {
      title: 'Trades',
      value: kpis.totalTrades,
      icon: Wrench,
      description: `${kpis.totalTradeItems} trade items`,
    },
    {
      title: 'Responsibilities',
      value: kpis.totalResponsibilities,
      icon: ClipboardList,
      description: 'Total responsibilities defined',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {metricsData.map((metric, index) => {
        const Icon = metric.icon;
        const hasIncrease = metric.change?.type === 'increase';
        
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              
              <div className="flex items-center justify-between mt-2">
                {metric.change && (
                  <div className="flex items-center gap-1">
                    {hasIncrease ? (
                      <TrendingUp className="h-3 w-3 text-green-600" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600" />
                    )}
                    <Badge 
                      variant="secondary" 
                      className={cn(
                        "text-xs",
                        hasIncrease ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      )}
                    >
                      {metric.change.value}%
                    </Badge>
                  </div>
                )}
                
                {metric.description && (
                  <p className="text-xs text-muted-foreground">
                    {metric.description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}