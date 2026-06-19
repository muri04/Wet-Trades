import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import type { MonthlyPoint } from '@/api/dashboardApi';

interface PerformanceChartProps {
  period: '6m' | '12m' | 'ytd';
  onPeriodChange: (period: '6m' | '12m' | 'ytd') => void;
  monthlySeries: MonthlyPoint[];
}

export function PerformanceChart({ period, onPeriodChange, monthlySeries }: PerformanceChartProps) {
  const formatValue = (value: number) => {
    if (value >= 1000000) return `EGP ${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `EGP ${(value / 1000).toFixed(0)}K`;
    return `EGP ${value}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Performance Overview</CardTitle>
          <Tabs value={period} onValueChange={(value) => onPeriodChange(value as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="6m">6M</TabsTrigger>
              <TabsTrigger value="12m">12M</TabsTrigger>
              <TabsTrigger value="ytd">YTD</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        {monthlySeries.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-16">
            No data available for this period
          </p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Contract Volume</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="contracts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">Contract Value</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                    <Tooltip formatter={(value) => [formatValue(Number(value)), 'Value']} />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(var(--chart-2))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--chart-2))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}