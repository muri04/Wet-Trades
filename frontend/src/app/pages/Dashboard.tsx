import React, { useState, useMemo } from 'react';
import { useDashboard } from '@/shared/hooks/useDashboard';
import { DashboardAlerts } from '@/components/DashboardAlerts';
import { DashboardSkeleton } from '@/components/ui/loading-skeletons';
import { MetricsCards } from '@/shared/components/dashboard/MetricsCards';
import { RecentActivity } from '@/shared/components/dashboard/RecentActivity';
import { QuickInsights } from '@/shared/components/dashboard/QuickInsights';
import { PerformanceChart } from '@/shared/components/dashboard/PerformanceChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

/**
 * Dashboard — single-orchestrator pattern.
 *
 * Fires exactly 1 API call: GET /api/dashboard/initial
 * All sub-components receive data via props — zero component-level fetching.
 */
export function Dashboard() {
  const [chartPeriod, setChartPeriod] = useState<'6m' | '12m' | 'ytd'>('6m');
  const months = chartPeriod === '12m' ? 12 : chartPeriod === 'ytd' ? new Date().getMonth() + 1 : 6;

  // ═══════════════════════════════════════════════════════════════════════
  //  🔑 SINGLE BFF CALL — everything the dashboard needs
  // ═══════════════════════════════════════════════════════════════════════
  const { data: dashboardData, isLoading } = useDashboard(months);

  // ── Derived data (all from BFF response, no extra requests) ─────────
  const projectData = useMemo(() =>
    (dashboardData?.topProjects ?? []).map(p => ({
      name: p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name,
      fullName: p.name,
      value: p.value,
      count: p.count,
    }))
  , [dashboardData]);

  const subcontractorData = useMemo(() =>
    (dashboardData?.topSubcontractors ?? []).map(s => ({
      name: s.companyName.length > 15 ? s.companyName.substring(0, 15) + '...' : s.companyName,
      fullName: s.companyName,
      value: s.value,
      count: s.count,
    }))
  , [dashboardData]);

  const colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formatTooltipValue: any = (value: unknown, name: string): [string, string] => {
    const numValue = Number(value);
    if (isNaN(numValue)) return [String(value), name];
    if (name === 'Value' || name === 'Value (EGP)' || name === 'value') {
      if (numValue >= 1000000) return [`EGP ${(numValue / 1000000).toFixed(1)}M`, 'Value'];
      if (numValue >= 1000) return [`EGP ${(numValue / 1000).toFixed(0)}K`, 'Value'];
      return [`EGP ${numValue}`, 'Value'];
    }
    if (name === 'Avg Rate' || name === 'averageRate') {
      return [`EGP ${numValue.toFixed(2)}`, 'Avg Rate'];
    }
    return [numValue.toString(), name];
  };

  if (isLoading || !dashboardData) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Comprehensive overview of your subcontract management system
        </p>
      </div>

      {/* Alert System — receives data via props */}
      <DashboardAlerts alerts={dashboardData.highValueAlerts} />

      {/* KPI Cards — receives data via props */}
      <MetricsCards kpis={dashboardData.kpis} />

      {/* Activity Feed & Project Insights — both via props */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity activities={dashboardData.recentActivity} />
        <QuickInsights insights={dashboardData.projectInsights} />
      </div>

      {/* Performance Chart — monthlySeries via props */}
      <PerformanceChart
        period={chartPeriod}
        onPeriodChange={setChartPeriod}
        monthlySeries={dashboardData.monthlySeries}
      />

      {/* Detailed Charts — all data from the same BFF response */}
      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Time Trends</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="subcontractors">Subcontractors</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle>Subcontracts Issued Per Month</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="contracts" stroke="#8884d8" name="Contracts" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Total Value Per Month</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={formatTooltipValue} />
                    <Legend />
                    <Line type="monotone" dataKey="value" stroke="#82ca9d" name="Value (EGP)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="projects" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle>Total Value Per Project</CardTitle></CardHeader>
              <CardContent>
                {projectData.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-16">No project data available</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={projectData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                      <Tooltip formatter={formatTooltipValue} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Subcontracts Per Project</CardTitle></CardHeader>
              <CardContent>
                {projectData.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-16">No project data available</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={projectData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subcontractors" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle>Top Subcontractors by Value</CardTitle></CardHeader>
              <CardContent>
                {subcontractorData.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-16">No subcontractor data</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={subcontractorData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                      <Tooltip formatter={formatTooltipValue} />
                      <Bar dataKey="value" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Subcontractor Value Distribution</CardTitle></CardHeader>
              <CardContent>
                {subcontractorData.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-16">No subcontractor data</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={subcontractorData.slice(0, 5)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="hsl(var(--primary))"
                        dataKey="value"
                      >
                        {subcontractorData.slice(0, 5).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={formatTooltipValue} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
