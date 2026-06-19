/**
 * PERMISSION GUARD
 * 
 * This component provides UI-level permission checking based on user roles.
 * It hides content from users who don't have the required permissions.
 * 
 * SECURITY WARNING: This is a UI helper only. The backend MUST enforce
 * all authorization via:
 * - API endpoint authorization checks
 * - Database Row Level Security (RLS) policies
 * - JWT token validation
 * 
 * Frontend checks can be bypassed by malicious users manipulating client code.
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions, Permission } from '@/hooks/usePermissions';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission: Permission;
  fallbackPath?: string;
  showAccessDenied?: boolean;
}

export function PermissionGuard({ 
  children, 
  permission, 
  fallbackPath = '/dashboard',
  showAccessDenied = true 
}: PermissionGuardProps) {
  const { hasPermission } = usePermissions();

  if (!hasPermission(permission)) {
    if (showAccessDenied) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-destructive/10 p-3">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
                <p className="text-muted-foreground">
                  You don't have permission to access this page.
                </p>
                <p className="text-sm text-muted-foreground">
                  Required permission: <code className="font-mono">{permission}</code>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
    
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
}
