import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormAction {
  label: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

interface FormActionsProps {
  actions?: FormAction[];
  submitLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  isSubmitting?: boolean;
  showCancel?: boolean;
  showSubmit?: boolean;
  className?: string;
  align?: 'left' | 'center' | 'right' | 'between';
  orientation?: 'horizontal' | 'vertical';
}

export function FormActions({
  actions,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  onCancel,
  isSubmitting = false,
  showCancel = true,
  showSubmit = true,
  className,
  align = 'right',
  orientation = 'horizontal'
}: FormActionsProps) {
  const defaultActions: FormAction[] = [
    ...(showCancel ? [{
      label: cancelLabel,
      type: 'button' as const,
      variant: 'outline' as const,
      onClick: onCancel,
      disabled: isSubmitting
    }] : []),
    ...(showSubmit ? [{
      label: submitLabel,
      type: 'submit' as const,
      variant: 'default' as const,
      loading: isSubmitting,
      disabled: isSubmitting
    }] : [])
  ];

  const allActions = actions || defaultActions;

  const getAlignmentClass = () => {
    switch (align) {
      case 'left':
        return 'justify-start';
      case 'center':
        return 'justify-center';
      case 'between':
        return 'justify-between';
      default:
        return 'justify-end';
    }
  };

  const containerClasses = cn(
    'flex gap-3 pt-6',
    orientation === 'vertical' ? 'flex-col' : 'flex-row',
    orientation === 'horizontal' && getAlignmentClass(),
    className
  );

  return (
    <div className={containerClasses}>
      {allActions.map((action, index) => (
        <Button
          key={index}
          type={action.type || 'button'}
          variant={action.variant || 'default'}
          onClick={action.onClick}
          disabled={action.disabled || action.loading}
          className={cn(
            orientation === 'vertical' && 'w-full',
            action.loading && 'cursor-not-allowed'
          )}
        >
          {action.loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {action.label}
            </>
          ) : (
            <>
              {action.icon && <span className="mr-2">{action.icon}</span>}
              {action.label}
            </>
          )}
        </Button>
      ))}
    </div>
  );
}