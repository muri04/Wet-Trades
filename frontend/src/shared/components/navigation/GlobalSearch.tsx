import { useState, useCallback, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, FileText, Users, FolderOpen, Calculator } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/shared/components/ui/command";
import { Button } from "@/shared/components/ui/button";
import { apiService } from "@/api/apiService";
import { ROUTES } from "@/shared/config/routes";

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'project' | 'subcontractor' | 'subcontract' | 'page';
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface SearchIndexData {
  projects: Array<{ id: number; name: string; location?: string }>;
  subcontractors: Array<{ id: number; companyName: string; representativeName?: string }>;
  subcontracts: Array<{ id: number; contractNumber?: string; projectId?: number }>;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const { data: searchData } = useQuery({
    queryKey: ['global-search-data'],
    queryFn: async () => {
      const response = await apiService.get<SearchIndexData>('/api/app/search-index');
      const payload = response as unknown as { data?: SearchIndexData };
      const index = payload.data ?? (response as unknown as SearchIndexData);

      return {
        projects: index.projects.map((project) => ({
          id: String(project.id),
          name: project.name,
          location: project.location,
        })),
        subcontractors: index.subcontractors.map((subcontractor) => ({
          id: String(subcontractor.id),
          companyName: subcontractor.companyName,
          representativeName: subcontractor.representativeName ?? '',
        })),
        subcontracts: index.subcontracts.map((subcontract) => ({
          id: String(subcontract.id),
          contractNumber: subcontract.contractNumber,
          projectId: subcontract.projectId,
        })),
      };
    },
    enabled: open,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const projects = searchData?.projects ?? [];
  const subcontractors = searchData?.subcontractors ?? [];
  const subcontracts = searchData?.subcontracts ?? [];

  const searchResults = useMemo((): SearchResult[] => {
    const results: SearchResult[] = [];

    // Quick navigation pages
    const pages: SearchResult[] = [
      {
        id: 'dashboard',
        title: 'Dashboard',
        type: 'page',
        icon: FolderOpen,
        href: ROUTES.DASHBOARD,
      },
      {
        id: 'projects',
        title: 'Projects',
        type: 'page',
        icon: FolderOpen,
        href: ROUTES.PROJECTS,
      },
      {
        id: 'subcontractors',
        title: 'Subcontractors',
        type: 'page',
        icon: Users,
        href: ROUTES.SUBCONTRACTORS,
      },
      {
        id: 'subcontracts',
        title: 'Subcontracts',
        type: 'page',
        icon: FileText,
        href: ROUTES.SUBCONTRACTS,
      },
      {
        id: 'rate-estimator',
        title: 'AI Rate Estimator',
        type: 'page',
        icon: Calculator,
        href: ROUTES.RATE_ESTIMATOR,
      },
    ];

    // Projects
    const projectResults: SearchResult[] = projects.map((project) => ({
      id: `project-${project.id}`,
      title: project.name,
      subtitle: `Project • ${project.location || 'No location'}`,
      type: 'project',
      icon: FolderOpen,
      href: ROUTES.PROJECT_DETAIL.replace(':id', project.id),
    }));

    // Subcontractors
    const subcontractorResults: SearchResult[] = subcontractors.map((subcontractor) => ({
      id: `subcontractor-${subcontractor.id}`,
      title: subcontractor.companyName,
      subtitle: `Subcontractor • ${subcontractor.representativeName || 'No contact'}`,
      type: 'subcontractor',
      icon: Users,
      href: ROUTES.SUBCONTRACTOR_DETAIL.replace(':id', subcontractor.id),
    }));

    // Subcontracts
    const subcontractResults: SearchResult[] = subcontracts.map((subcontract) => ({
      id: `subcontract-${subcontract.id}`,
      title: subcontract.contractNumber || `Subcontract ${subcontract.id}`,
      subtitle: `Subcontract • ${subcontract.projectId || 'No project'}`,
      type: 'subcontract',
      icon: FileText,
      href: ROUTES.SUBCONTRACT_DETAIL.replace(':id', subcontract.id),
    }));

    return [...pages, ...projectResults, ...subcontractorResults, ...subcontractResults];
  }, [projects, subcontractors, subcontracts]);

  const handleSelect = useCallback((href: string) => {
    setOpen(false);
    navigate(href);
  }, [navigate]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      setOpen((open) => !open);
    }
  }, []);

  // Add keyboard shortcut listener
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-40 lg:w-64"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        <span className="hidden lg:inline-flex">Search everything...</span>
        <span className="inline-flex lg:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search projects, subcontractors, subcontracts..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          
          <CommandGroup heading="Quick Navigation">
            {searchResults
              .filter((result) => result.type === 'page')
              .map((result) => {
                const Icon = result.icon;
                return (
                  <CommandItem
                    key={result.id}
                    value={result.title}
                    onSelect={() => handleSelect(result.href)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <span>{result.title}</span>
                  </CommandItem>
                );
              })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Projects">
            {searchResults
              .filter((result) => result.type === 'project')
              .slice(0, 5)
              .map((result) => {
                const Icon = result.icon;
                return (
                  <CommandItem
                    key={result.id}
                    value={`${result.title} ${result.subtitle}`}
                    onSelect={() => handleSelect(result.href)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <div className="flex flex-col">
                      <span>{result.title}</span>
                      {result.subtitle && (
                        <span className="text-xs text-muted-foreground">
                          {result.subtitle}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Subcontractors">
            {searchResults
              .filter((result) => result.type === 'subcontractor')
              .slice(0, 5)
              .map((result) => {
                const Icon = result.icon;
                return (
                  <CommandItem
                    key={result.id}
                    value={`${result.title} ${result.subtitle}`}
                    onSelect={() => handleSelect(result.href)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <div className="flex flex-col">
                      <span>{result.title}</span>
                      {result.subtitle && (
                        <span className="text-xs text-muted-foreground">
                          {result.subtitle}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Subcontracts">
            {searchResults
              .filter((result) => result.type === 'subcontract')
              .slice(0, 5)
              .map((result) => {
                const Icon = result.icon;
                return (
                  <CommandItem
                    key={result.id}
                    value={`${result.title} ${result.subtitle}`}
                    onSelect={() => handleSelect(result.href)}
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    <div className="flex flex-col">
                      <span>{result.title}</span>
                      {result.subtitle && (
                        <span className="text-xs text-muted-foreground">
                          {result.subtitle}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                );
              })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
