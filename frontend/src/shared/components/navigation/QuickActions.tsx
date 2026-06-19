import React, { useState } from 'react';
import { Plus, FileText, Users, Building, Hammer } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';

interface QuickAction {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  shortcut?: string;
}

export function QuickActions() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const quickActions: QuickAction[] = [
    {
      label: 'New Project',
      icon: Building,
      action: () => navigate('/projects?action=create'),
      shortcut: '⌘P'
    },
    {
      label: 'New Subcontract',
      icon: FileText,
      action: () => navigate('/subcontracts?action=create'),
      shortcut: '⌘S'
    },
    {
      label: 'New Subcontractor',
      icon: Users,
      action: () => navigate('/subcontractors?action=create'),
      shortcut: '⌘U'
    },
    {
      label: 'New Trade',
      icon: Hammer,
      action: () => navigate('/trades?action=create'),
      shortcut: '⌘T'
    }
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Quick Create
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Create New</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {quickActions.map((action, index) => (
          <DropdownMenuItem
            key={index}
            onClick={() => handleActionClick(action.action)}
            className="cursor-pointer"
          >
            <action.icon className="mr-2 h-4 w-4" />
            <span className="flex-1">{action.label}</span>
            {action.shortcut && (
              <span className="text-xs text-muted-foreground ml-2">
                {action.shortcut}
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}