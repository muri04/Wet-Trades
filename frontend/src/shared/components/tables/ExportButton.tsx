import React from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import * as XLSX from 'xlsx';

export type ExportFormat = 'csv' | 'excel' | 'json';

interface ExportButtonProps {
  data: any[];
  filename: string;
  columns?: { key: string; label: string; }[];
  onExport?: (format: ExportFormat, data: any[]) => void;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

export function ExportButton({
  data,
  filename,
  columns,
  onExport,
  className,
  variant = 'outline',
  size = 'sm'
}: ExportButtonProps) {
  const downloadFile = (content: string, name: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const processData = (format: ExportFormat) => {
    if (!data || data.length === 0) return;

    let processedData = data;
    
    // Filter data based on columns if provided
    if (columns) {
      processedData = data.map(item => {
        const filtered: any = {};
        columns.forEach(col => {
          filtered[col.label] = item[col.key] || '';
        });
        return filtered;
      });
    }

    // Call custom export handler if provided
    if (onExport) {
      onExport(format, processedData);
      return;
    }

    // Default export implementation
    const timestamp = new Date().toISOString().split('T')[0];
    const fullFilename = `${filename}_${timestamp}`;

    switch (format) {
      case 'csv':
        const csvHeaders = Object.keys(processedData[0]).join(',');
        const csvRows = processedData.map(row => 
          Object.values(row).map(value => `"${value}"`).join(',')
        );
        const csvContent = [csvHeaders, ...csvRows].join('\n');
        downloadFile(csvContent, `${fullFilename}.csv`, 'text/csv');
        break;

      case 'excel':
        const ws = XLSX.utils.json_to_sheet(processedData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Data');
        XLSX.writeFile(wb, `${fullFilename}.xlsx`);
        break;

      case 'json':
        const jsonContent = JSON.stringify(processedData, null, 2);
        downloadFile(jsonContent, `${fullFilename}.json`, 'application/json');
        break;
    }
  };

  if (!data || data.length === 0) {
    return (
      <Button 
        variant={variant} 
        size={size} 
        disabled 
        className={className}
      >
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => processData('excel')}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => processData('csv')}>
          <FileText className="h-4 w-4 mr-2" />
          CSV (.csv)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => processData('json')}>
          <FileText className="h-4 w-4 mr-2" />
          JSON (.json)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}