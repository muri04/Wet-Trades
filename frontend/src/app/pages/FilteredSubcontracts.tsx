import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Eye, Edit, Loader2 } from 'lucide-react';
import { reportsApi } from '@/api/reportsApi';
import { formatCurrency } from '@/utils/currency';

/**
 * FilteredSubcontracts — previously filtered client-side using useSubcontractFiltering
 * (which required the full 372kB subcontracts payload to be loaded first).
 *
 * Now calls GET /api/reports/summary with URL params — backend filters, aggregates,
 * and returns only the matching rows. Zero client-side filtering.
 */
export function FilteredSubcontracts() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Extract filter parameters from URL
  const month        = searchParams.get('month') ?? undefined;
  const year         = searchParams.get('year') ?? undefined;
  const location     = searchParams.get('location') ?? undefined;
  const trades       = searchParams.get('trades') ?? undefined;
  const projectName  = searchParams.get('projectName') ?? undefined;
  const projectCode  = searchParams.get('projectCode') ?? undefined;
  const facilities   = searchParams.get('facilities') ?? undefined;

  const bffFilters = {
    ...(month       && month       !== 'all' ? { month }       : {}),
    ...(year        && year        !== 'all' ? { year }        : {}),
    ...(location    && location    !== 'all' ? { location }    : {}),
    ...(trades      && trades      !== 'all' ? { trade: trades }: {}),
    ...(projectName && projectName !== 'all' ? { projectName } : {}),
    ...(projectCode && projectCode !== 'all' ? { projectCode } : {}),
    ...(facilities                           ? { facilities }  : {}),
    pageSize: 500,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['reports', 'filtered-subcontracts', bffFilters],
    queryFn: () => reportsApi.getBffReportSummary(bffFilters),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });

  const rows = data?.tableData ?? [];

  const getHeaderTitle = () => {
    if (projectName && projectName !== 'all') return `Subcontracts for Project: ${projectName}`;
    if (location    && location    !== 'all') return `Subcontracts for Location: ${location}`;
    if (trades      && trades      !== 'all') return `Subcontracts for Trade: ${trades}`;
    return 'Filtered Subcontracts';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-primary mx-auto" />
          <p className="mt-4 text-gray-600">Loading subcontracts…</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-destructive">Failed to load filtered subcontracts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/report', { replace: true })}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Report
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{getHeaderTitle()}</h1>
            <p className="text-muted-foreground">
              {rows.length} result{rows.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
      </div>

      {/* Applied Filters Summary */}
      {Object.keys(bffFilters).length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Applied Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {month       && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Month: {month}</span>}
              {year        && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Year: {year}</span>}
              {location    && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Location: {location}</span>}
              {trades      && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Trade: {trades}</span>}
              {projectName && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Project: {projectName}</span>}
              {facilities  && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Facilities: {facilities}</span>}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <p className="text-lg mb-2">No subcontracts found for this context.</p>
              <p>Try adjusting your filters or check if data exists for the selected criteria.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rows.map((row, idx) => (
            <Card key={`${row.item}-${idx}`} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                  <div className="md:col-span-2">
                    <h3 className="font-semibold text-lg text-blue-600">{row.item}</h3>
                    <p className="text-sm text-muted-foreground">{row.unit}</p>
                  </div>
                  <div>
                    <p className="font-medium">{row.totalQuantity.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Quantity</p>
                  </div>
                  <div>
                    <p className="font-medium">{formatCurrency(row.averageRate)}</p>
                    <p className="text-sm text-muted-foreground">Avg Rate</p>
                  </div>
                  <div>
                    <p className="font-medium text-green-600">{formatCurrency(row.totalAmount)}</p>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
