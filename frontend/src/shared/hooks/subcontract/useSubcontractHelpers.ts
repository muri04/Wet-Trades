import { useMemo } from 'react';
import { useBootstrapContext } from '@/shared/contexts/BootstrapContext';

export function useSubcontractHelpers() {
  const { data: bootstrapData } = useBootstrapContext();
  const projects = bootstrapData?.projects ?? [];
  const subcontractors = bootstrapData?.subcontractors ?? [];

  // Build O(1) lookup maps once — avoids Array.find per row per render
  const projectMap = useMemo(
    () => new Map(projects.map(p => [String(p.id), p])),
    [projects]
  );

  const subcontractorMap = useMemo(
    () => new Map(subcontractors.map(s => [String(s.id), s])),
    [subcontractors]
  );

  const getProjectName = (projectId: string) => {
    return projectMap.get(String(projectId))?.name ?? projectId;
  };

  const getProjectCode = (projectId: string) => {
    return projectMap.get(String(projectId))?.code ?? '';
  };

  const getSubcontractorName = (subcontractorId: string) => {
    return subcontractorMap.get(String(subcontractorId))?.companyName ?? subcontractorId;
  };

  return {
    getProjectName,
    getProjectCode,
    getSubcontractorName,
    projectMap,
    subcontractorMap,
  };
}
