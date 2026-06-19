import React from 'react';
import { Outlet } from 'react-router-dom';
import { AppLayout } from '@/shared/layouts/AppLayout';

export function DashboardLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}