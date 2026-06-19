import React, { useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Building,
  Users,
  FileText,
  Hammer,
  Calculator,
  BarChart3,
  Bell,
  Settings,
  ChevronRight,
} from "lucide-react";
import { useAlerts } from "@/shared/hooks/useAlerts";
import { usePermissions } from "@/shared/hooks/usePermissions";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";
  const { unreadCount } = useAlerts();
  const { isAdmin, canManageUsers } = usePermissions();

  // Filter navigation items based on user permissions
  const navigationItems = useMemo(() => {
    const allItems = [
      {
        title: "Overview",
        items: [
          { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
          {
            title: "Alerts",
            url: "/alerts",
            icon: Bell,
            badge: unreadCount > 0 ? unreadCount : undefined,
          },
        ],
      },
      {
        title: "Management",
        items: [
          { title: "Projects", url: "/projects", icon: Building },
          { title: "Subcontractors", url: "/subcontractors", icon: Users },
          { title: "Trades", url: "/trades", icon: Hammer },
          { title: "Responsibilities", url: "/responsibilities", icon: Settings },
          { title: "Subcontracts", url: "/subcontracts", icon: FileText },
        ],
      },
      {
        title: "Tools",
        items: [{ title: "Reports", url: "/reports", icon: BarChart3 }],
      },
    ];

    // Only add System section if user has admin permissions
    if (canManageUsers) {
      allItems.push({
        title: "System",
        items: [
          { title: "Users", url: "/users", icon: Users },
        ],
      });
    }

    return allItems;
  }, [unreadCount, canManageUsers]);

  const isActive = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) =>
    cn(
      "w-full justify-start transition-colors",
      isActive(path)
        ? "bg-primary/10 text-primary border-r-2 border-primary"
        : "hover:bg-muted/50"
    );

  return (
    <Sidebar
      variant="inset"
      className="border-r overflow-hidden"
      collapsible="icon"
    >
      <div className="flex h-14 items-center border-b px-4">
        {!collapsed && (
          <div className="flex items-center gap-6 w-full">
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
              <Building className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">Wet Trades</span>
          </div>
        )}
        {collapsed && (
          <div className="h-8 w-8 rounded bg-primary flex items-center justify-center mx-auto">
            <Building className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
      </div>

      <SidebarContent className="px-0">
        {navigationItems.map((section, sectionIndex) => (
          <SidebarGroup key={sectionIndex} className="py-2">
            {!collapsed && (
              <SidebarGroupLabel className="text-xs font-medium text-muted-foreground px-4 py-1">
                {section.title}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className={collapsed ? "px-2" : "px-2"}>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      size={collapsed ? "default" : "default"}
                      className={
                        collapsed ? "h-12 w-12 p-0 justify-center mx-auto" : ""
                      }
                    >
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className={getNavClassName(item.url)}
                        title={collapsed ? item.title : undefined}
                      >
                        <item.icon
                          className={cn(
                            "h-5 w-5 flex-shrink-0",
                            collapsed ? "mx-auto" : "mr-3"
                          )}
                        />
                        {!collapsed && (
                          <>
                            <span className="flex-1">{item.title}</span>
                            {item.badge && (
                              <Badge
                                variant="secondary"
                                className="ml-auto h-5 px-1.5 text-xs"
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
