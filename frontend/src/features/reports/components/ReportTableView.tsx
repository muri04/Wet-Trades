import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportTableData } from "@/types/report";
import { formatCurrency } from "@/utils/currency";

interface ReportTableViewProps {
  tableData: ReportTableData[];
}

export function ReportTableView({ tableData }: ReportTableViewProps) {
  // Note: Using custom formatting without currency symbol for report view
  const formatNumber = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (tableData.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data available for the table. Please adjust your filters.
      </div>
    );
  }

  return (
    <div data-graphs-container>
      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Report Data Table</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead >Item</TableHead>
                <TableHead className="text-center">Unit</TableHead>

                <TableHead className="text-center">
                  Average Rate<div className="text-center">EGP</div>
                </TableHead>
                <TableHead className="text-center">Total Quantity</TableHead>

                <TableHead className="text-center">
                  Total Amount<div className="text-center">EGP</div>
                </TableHead>
                <TableHead className="text-center">Wastage %</TableHead>

                <TableHead className="text-center">Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="font-bold">{row.item}</TableCell>
                  <TableCell className="text-center">{row.unit}</TableCell>

                  <TableCell className="text-center font-bold">
                    {formatCurrency(row.averageRate)}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.totalQuantity.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center">
                    {formatCurrency(row.totalAmount)}
                  </TableCell>

                  <TableCell className="text-center font-bold">{row.wastage}%</TableCell>
                  <TableCell className="text-center">{row.count}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
