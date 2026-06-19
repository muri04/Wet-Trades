import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FormContainerProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  showHeader?: boolean;
  headerActions?: React.ReactNode;
}

export function FormContainer({
  title,
  description,
  children,
  className,
  showHeader = true,
  headerActions
}: FormContainerProps) {
  return (
    <Card className={cn('w-full', className)}>
      {showHeader && (title || description || headerActions) && (
        <CardHeader className="pb-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              {title && (
                <h2 className="text-2xl font-semibold leading-none tracking-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {headerActions && (
              <div className="flex items-center gap-2">
                {headerActions}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className={cn('space-y-6', !showHeader && 'pt-6')}>
        {children}
      </CardContent>
    </Card>
  );
}