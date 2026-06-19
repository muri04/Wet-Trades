import React from "react";
import { SidebarProvider, SidebarInset } from "@/shared/components/ui/sidebar";
import { AppSidebar } from "@/shared/components/navigation/AppSidebar";
import { TopNavigation } from "@/shared/components/navigation/TopNavigation";
import { QuickActions } from "@/shared/components/navigation/QuickActions";
import { Toaster } from "@/shared/components/ui/toaster";
import { RealtimeProvider } from "@/shared/contexts/RealtimeContext";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function AppLayout({ children, className }: AppLayoutProps) {
  return (
    <RealtimeProvider>
      <SidebarProvider
        defaultOpen={true}
        style={
          {
            "--sidebar-width": "18rem",
            "--sidebar-width-icon": "4.75rem",
          } as React.CSSProperties
        }
      >
        <div className="flex min-h-screen w-full bg-background">
          <AppSidebar />

          <SidebarInset>
            <div className="flex flex-col min-h-screen w-full">
              {/* Header */}
              <TopNavigation />

              {/* Main content */}
              <main className={cn("flex-1 overflow-auto p-6", className)}>
                <div className="flex items-center justify-end mb-6">
                  <QuickActions />
                </div>
                {children}
              </main>
            </div>
          </SidebarInset>
        </div>

        <Toaster />
      </SidebarProvider>
      <footer className="h-12 w-full border-t py-4 text-left text-sm text-gray-500 bg-white fixed bottom-0 left-0 z-50">
        <div className="px-6">
          ©️ {new Date().getFullYear()} Developed by{" "}
          <span className="font-semibold text-gray-700">
            Eng. Mostafa Ashraf
          </span>
        </div>
      </footer>
    </RealtimeProvider>
  );
}
