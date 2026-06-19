import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Download, Archive, Edit } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';

interface BulkAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  variant?: 'default' | 'destructive';
  onClick: () => void;
}

interface BulkActionsProps {
  selectedCount: number;
  actions?: BulkAction[];
  onBulkDelete?: () => void;
  onBulkExport?: () => void;
  onBulkEdit?: () => void;
  onBulkArchive?: () => void;
}

export function BulkActions({
  selectedCount,
  actions,
  onBulkDelete,
  onBulkExport,
  onBulkEdit,
  onBulkArchive
}: BulkActionsProps) {
  if (selectedCount === 0) return null;

  const defaultActions: BulkAction[] = [
    ...(onBulkExport ? [{
      id: 'export',
      label: 'Export Selected',
      icon: <Download className="h-4 w-4" />,
      onClick: onBulkExport
    }] : []),
    ...(onBulkEdit ? [{
      id: 'edit',
      label: 'Bulk Edit',
      icon: <Edit className="h-4 w-4" />,
      onClick: onBulkEdit
    }] : []),
    ...(onBulkArchive ? [{
      id: 'archive',
      label: 'Archive Selected',
      icon: <Archive className="h-4 w-4" />,
      onClick: onBulkArchive
    }] : []),
    ...(onBulkDelete ? [{
      id: 'delete',
      label: 'Delete Selected',
      icon: <Trash2 className="h-4 w-4" />,
      variant: 'destructive' as const,
      onClick: onBulkDelete
    }] : [])
  ];

  const allActions = actions || defaultActions;

  if (allActions.length === 0) return null;

  return (
    <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg border">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="font-medium">
          {selectedCount} selected
        </Badge>
      </div>
      
      <div className="flex items-center gap-2">
        {allActions.length === 1 ? (
          <Button
            variant={allActions[0].variant || 'default'}
            size="sm"
            onClick={allActions[0].onClick}
            className="gap-2"
          >
            {allActions[0].icon}
            {allActions[0].label}
          </Button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {allActions.map((action, index) => (
                <React.Fragment key={action.id}>
                  <DropdownMenuItem
                    onClick={action.onClick}
                    className={action.variant === 'destructive' ? 'text-destructive' : ''}
                  >
                    <div className="flex items-center gap-2">
                      {action.icon}
                      {action.label}
                    </div>
                  </DropdownMenuItem>
                  {index < allActions.length - 1 && action.variant === 'destructive' && (
                    <DropdownMenuSeparator />
                  )}
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}