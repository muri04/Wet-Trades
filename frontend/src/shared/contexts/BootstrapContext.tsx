import React, { createContext, useContext } from 'react';
import { useBootstrap } from '@/shared/hooks/useBootstrap';
import type { BootstrapData } from '@/api/bootstrapApi';

interface BootstrapContextType {
  isLoading: boolean;
  isReady: boolean;
  error: Error | null;
  data: BootstrapData | null;
}

const BootstrapContext = createContext<BootstrapContextType | undefined>(undefined);

/**
 * BootstrapProvider — fires ONE request to GET /api/app/bootstrap.
 *
 * IMPORTANT: Children render IMMEDIATELY — no blocking spinner.
 * The bootstrap data populates query caches in the background so
 * CRUD hooks find their data ready when the user navigates there.
 *
 * The Dashboard renders via its own BFF call and does NOT need bootstrap.
 * Only CRUD pages (Projects, Trades, etc.) need bootstrap; they show
 * their own skeleton while it loads.
 */
export function BootstrapProvider({ children }: { children: React.ReactNode }) {
  const { data, isLoading, isError, error } = useBootstrap();

  const value: BootstrapContextType = {
    isLoading,
    isReady: !isLoading && !isError,
    error: isError ? (error as Error) : null,
    data: data ?? null,
  };

  // Render children immediately — no blocking.
  // Bootstrap loads in the background; stale-while-revalidate pattern.
  return (
    <BootstrapContext.Provider value={value}>
      {children}
    </BootstrapContext.Provider>
  );
}

export function useBootstrapContext() {
  const ctx = useContext(BootstrapContext);
  if (!ctx) throw new Error('useBootstrapContext must be used within BootstrapProvider');
  return ctx;
}
