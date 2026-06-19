
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ReportTableData } from '@/types/report';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';

interface ProjectComparisonChartProps {
  tableData: ReportTableData[];
  /** @deprecated - no longer used; aggregation done server-side */
  subcontracts?: any[];
  isLoading?: boolean;
  /** BFF table rows that include projectName per row (used for cross-project comparison) */
  bffTableRows?: BffTableRow[];
}

interface BffTableRow {
  item: string;
  unit: string;
  totalQuantity: number;
  averageRate: number;
  totalAmount: number;
  wastage: number;
  count: number;
  trade: string;
  projectName: string;
}

interface ProjectTradeData {
  projectName: string;
  averageRate: number;
  totalAmount: number;
  wastage: number;
  quantity: number;
}

export function ProjectComparisonChart({ tableData, isLoading, bffTableRows = [] }: ProjectComparisonChartProps) {
  const [selectedTradeItem, setSelectedTradeItem] = useState<string>('');

  // Get unique trade items from bffTableRows (preferred) or fallback to tableData
  const tradeItems = useMemo(() => {
    const source = bffTableRows.length > 0 ? bffTableRows : tableData;
    const items = new Set<string>();
    source.forEach(row => items.add(row.item));
    return Array.from(items).sort();
  }, [bffTableRows, tableData]);

  // Build project-comparison data from BFF rows (server-side aggregated, per-project per-item)
  const projectComparisonData = useMemo((): ProjectTradeData[] => {
    if (!selectedTradeItem) return [];

    // Use bffTableRows if available (have projectName); otherwise we can't do cross-project comparison
    const rows = bffTableRows.filter(r => r.item === selectedTradeItem);
    if (rows.length === 0) return [];

    const projectMap = new Map<string, {
      totalAmount: number;
      totalQuantity: number;
      totalWastage: number;
      count: number;
    }>();

    rows.forEach(row => {
      const key = row.projectName;
      const existing = projectMap.get(key);
      if (existing) {
        existing.totalAmount += row.totalAmount;
        existing.totalQuantity += row.totalQuantity;
        existing.totalWastage += row.wastage;
        existing.count += 1;
      } else {
        projectMap.set(key, {
          totalAmount: row.totalAmount,
          totalQuantity: row.totalQuantity,
          totalWastage: row.wastage,
          count: 1,
        });
      }
    });

    return Array.from(projectMap.entries())
      .map(([projectName, data]) => ({
        projectName: projectName.length > 20 ? projectName.substring(0, 20) + '...' : projectName,
        averageRate: data.totalQuantity > 0 ? data.totalAmount / data.totalQuantity : 0,
        totalAmount: data.totalAmount,
        wastage: data.count > 0 ? data.totalWastage / data.count : 0,
        quantity: data.totalQuantity,
      }))
      .filter(p => p.totalAmount > 0);
  }, [selectedTradeItem, bffTableRows]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ProjectTradeData;
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{data.projectName}</p>
          <p className="text-blue-600">{`Trade Item: ${selectedTradeItem}`}</p>
          <p className="text-green-600">{`Average Rate: EGP ${data.averageRate.toFixed(2)}`}</p>
          <p className="text-orange-600">{`Total Amount: EGP ${data.totalAmount.toLocaleString()}`}</p>
          <p className="text-red-600">{`Wastage: ${data.wastage.toFixed(1)}%`}</p>
          <p className="text-gray-600">{`Quantity: ${data.quantity.toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Project Comparison Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-80">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading project data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // If no bffTableRows provided, the chart cannot do cross-project breakdown
  if (bffTableRows.length === 0) {
    return (
      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Project Comparison Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">Project comparison unavailable</p>
            <p className="text-sm mt-2">Apply a project filter to see cross-project trade item comparisons</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="print:shadow-none">
      <CardHeader>
        <CardTitle>Project Comparison Analysis</CardTitle>
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Trade Item to Analyze:</label>
          <Select value={selectedTradeItem} onValueChange={setSelectedTradeItem}>
            <SelectTrigger className="w-full md:w-80">
              <SelectValue placeholder="Choose a trade item..." />
            </SelectTrigger>
            <SelectContent>
              {tradeItems.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {!selectedTradeItem ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">Select a trade item to view project comparison</p>
            <p className="text-sm mt-2">Choose from the dropdown above to analyze rates across projects</p>
          </div>
        ) : projectComparisonData.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">No project data available</p>
            <p className="text-sm mt-2">The selected trade item "{selectedTradeItem}" has no data across projects</p>
          </div>
        ) : (
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectComparisonData}
                margin={{ top: 60, right: 30, left: 20, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="projectName"
                  angle={-45}
                  textAnchor="end"
                  height={120}
                  fontSize={12}
                  interval={0}
                />
                <YAxis
                  label={{ value: 'Average Rate (EGP)', angle: -90, position: 'outsideLeft', dx: -30,
                    style: { textAnchor: 'middle' } }}
                  fontSize={12}
                  interval={0}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar
                  dataKey="averageRate"
                  fill="#3b82f6"
                  name="Average Rate (EGP)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {selectedTradeItem && projectComparisonData.length > 0 && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Analysis Summary for "{selectedTradeItem}"</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium">Projects Analyzed:</span> {projectComparisonData.length}
              </div>
              <div>
                <span className="font-medium">Highest Rate:</span> EGP{' '}
                {Math.max(...projectComparisonData.map(p => p.averageRate)).toFixed(2)}
              </div>
              <div>
                <span className="font-medium">Lowest Rate:</span> EGP{' '}
                {Math.min(...projectComparisonData.map(p => p.averageRate)).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
