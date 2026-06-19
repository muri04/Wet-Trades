import React, { useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  ChevronRight, Home, FolderOpen, Users, Briefcase, 
  FileText, Settings, Bell, BarChart, Shield, Activity, DollarSign 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBootstrapContext } from "@/shared/contexts/BootstrapContext";
import { UserService } from "@/services/userService";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/shared/components/ui/tooltip";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

const routeLabels: Record<string, string> = {
  "": "Dashboard",
  dashboard: "Dashboard",
  projects: "Projects",
  subcontracts: "Subcontracts",
  subcontractors: "Subcontractors",
  trades: "Trades",
  users: "Users",
  responsibilities: "Responsibilities",
  alerts: "Alerts",
  reports: "Reports",
  "rate-estimator": "Rate Estimator",
  profile: "Profile",
  settings: "Settings",
  admin: "Admin",
  "activity-log": "Activity Log",
  filtered: "Filtered Subcontracts",
};

const routeIcons: Record<string, React.ComponentType<any>> = {
  projects: FolderOpen,
  subcontractors: Users,
  subcontracts: Briefcase,
  trades: FileText,
  responsibilities: FileText,
  users: Users,
  alerts: Bell,
  reports: BarChart,
  admin: Shield,
  profile: Users,
  settings: Settings,
  "activity-log": Activity,
  "rate-estimator": DollarSign,
};

const truncateLabel = (label: string, maxLength: number = 35): string => {
  if (label.length <= maxLength) return label;
  return `${label.substring(0, maxLength)}...`;
};

export function Breadcrumbs() {
  const location = useLocation();
  // Read from bootstrap context — 0 new requests
  const { data: bootstrapData, isLoading } = useBootstrapContext();
  
  const projects = bootstrapData?.projects ?? [];
  const subcontractors = bootstrapData?.subcontractors ?? [];
  const trades = bootstrapData?.trades ?? [];
  const responsibilities = bootstrapData?.responsibilities ?? [];
  
  const pathSegments = location.pathname.split("/").filter(Boolean);
  
  // Fetch users only when on user detail page
  const { data: usersData } = useQuery({
    queryKey: ['users-breadcrumb'],
    queryFn: () => UserService.getAll(),
    staleTime: 5 * 60 * 1000,
    enabled: pathSegments.includes('users') && pathSegments.length > 1,
  });
  const users = usersData?.data || [];

  const breadcrumbItems = useMemo(() => {
    const items: BreadcrumbItem[] = [{ label: "Home", href: "/" }];

    pathSegments.forEach((segment, index) => {
      const href = "/" + pathSegments.slice(0, index + 1).join("/");
      let label = routeLabels[segment] || segment;

      const previousSegment = index > 0 ? pathSegments[index - 1] : null;

      if (previousSegment === 'subcontractors' && subcontractors.length > 0 && !routeLabels[segment]) {
        const subcontractor = subcontractors.find((s) => String(s.id) === String(segment));
        if (subcontractor) {
          label = subcontractor.companyName;
        }
      } else if (previousSegment === 'projects' && projects.length > 0 && !routeLabels[segment]) {
        const project = projects.find((p) => String(p.id) === String(segment));
        if (project) {
          label = `${project.location}-${project.name}`;
        }
      } else if (previousSegment === 'trades' && trades.length > 0 && !routeLabels[segment]) {
        const trade = trades.find((t) => String(t.id) === String(segment));
        if (trade) {
          label = trade.name;
        }
      } else if (previousSegment === 'responsibilities' && responsibilities.length > 0 && !routeLabels[segment]) {
        const responsibility = responsibilities.find((r) => String(r.id) === String(segment));
        if (responsibility) {
          label = responsibility.name;
        }
      } else if (previousSegment === 'users' && users.length > 0 && !routeLabels[segment]) {
        const user = users.find((u: any) => String(u.id) === String(segment));
        if (user) {
          label = user.full_name || user.email || 'User';
        }
      }

      // Format if not a known route or entity
      if (!routeLabels[segment] && label === segment) {
        label = segment.charAt(0).toUpperCase() + segment.slice(1);
      }

      items.push({
        label,
        href: index === pathSegments.length - 1 ? undefined : href,
      });
    });

    return items;
  }, [location.pathname, projects, subcontractors, trades, responsibilities, users, pathSegments]);

  if (isLoading && pathSegments.length > 1) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center space-x-1 text-sm text-muted-foreground">
        <Home className="h-4 w-4" />
        <ChevronRight className="h-4 w-4 mx-1" />
        <Skeleton className="h-4 w-20" />
        <ChevronRight className="h-4 w-4 mx-1" />
        <Skeleton className="h-4 w-32" />
      </nav>
    );
  }

  return (
    <TooltipProvider>
      <nav aria-label="Breadcrumb" className="flex items-center space-x-1 text-sm text-muted-foreground">
        <ol className="flex items-center space-x-1" role="list">
          {breadcrumbItems.map((item, index) => (
            <li key={index} className="flex items-center" role="listitem">
              {index > 0 && <ChevronRight className="h-4 w-4 mx-1" />}

              {item.href ? (
                <Link
                  to={item.href}
                  className={cn(
                    "hover:text-foreground transition-colors",
                    index === 0 && "flex items-center gap-1"
                  )}
                >
                  {index === 0 && <Home className="h-4 w-4" />}
                  {item.label}
                </Link>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span 
                      className="text-foreground font-medium truncate max-w-[200px] block" 
                      aria-current="page"
                    >
                      {truncateLabel(item.label)}
                    </span>
                  </TooltipTrigger>
                  {item.label.length > 35 && (
                    <TooltipContent>
                      <p>{item.label}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </TooltipProvider>
  );
}
