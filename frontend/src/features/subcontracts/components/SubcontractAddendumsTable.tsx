import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { Subcontract } from '@/types/subcontract';
import { formatCurrency } from '@/utils/currency';

interface SubcontractAddendumsTableProps {
  addendums: Subcontract[];
}

export function SubcontractAddendumsTable({ addendums }: SubcontractAddendumsTableProps) {
  const navigate = useNavigate();
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-CA'); // yyyy-MM-dd format
  };
  
  const truncateDescription = (text?: string, maxLength = 50) => {
    if (!text) return '-';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };
  
  const handleRowClick = (addendumId: string) => {
    navigate(`/subcontracts/${addendumId}`);
  };
  
  return (
    <Card className="shadow-sm">
      <CardHeader className="bg-gray-50">
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-purple-600" />
          Addendums ({addendums.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {addendums.length > 0 ? (
          <div className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold">Addendum No.</TableHead>
                  <TableHead className="font-semibold">Contract No.</TableHead>
                  <TableHead className="font-semibold">Type</TableHead>
                  <TableHead className="text-right font-semibold">Total Value</TableHead>
                  <TableHead className="font-semibold">Issue Date</TableHead>
                  <TableHead className="font-semibold">Start Date</TableHead>
                  <TableHead className="font-semibold">End Date</TableHead>
                  <TableHead className="font-semibold">Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {addendums.map((addendum, index) => (
                  <TableRow 
                    key={addendum.id}
                    className={`cursor-pointer hover:bg-blue-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                    onClick={() => handleRowClick(addendum.id)}
                  >
                    <TableCell className="font-medium">
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        #{addendum.addendumNumber || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-gray-900">
                      {addendum.contractNumber}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        ADD
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-green-600">
                      {formatCurrency(addendum.totalValue)}
                    </TableCell>
                    <TableCell>{formatDate(addendum.dateOfIssuing)}</TableCell>
                    <TableCell>{formatDate(addendum.startDate)}</TableCell>
                    <TableCell>{formatDate(addendum.endDate)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {truncateDescription(addendum.description)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-gray-50 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <Plus className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Addendums
            </h3>
            <p className="text-gray-500">
              This subcontract has no addendums yet.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
