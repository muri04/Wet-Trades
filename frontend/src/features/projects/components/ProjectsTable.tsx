
import React, { memo, useMemo, useCallback } from 'react';
import { Project } from '@/types/project';
import { ImportPreviewDialog } from '@/components/ImportPreviewDialog';
import { ProjectsTableHeader } from './table/ProjectsTableHeader';
import { AdvancedFilters } from '@/shared/components/tables/AdvancedFilters';
import { BulkActions } from '@/shared/components/tables/BulkActions';
import { ExportButton } from '@/shared/components/tables/ExportButton';
import { ProjectsTableContent } from './table/ProjectsTableContent';
import { useProjectsTable } from '@/hooks/useProjectsTable';
import { useAdvancedFiltering } from '@/shared/hooks/core/useAdvancedFiltering';
import { useTableSelection } from '@/shared/hooks/core/useTableSelection';

interface ProjectsTableProps {
  onCreateNew?: () => void;
  onViewDetail: (projectId: string) => void;
  onEdit?: (project: Project) => void;
  onDelete?: (projectId: string) => void;
}

const ProjectsTable = memo(function ProjectsTable({ onCreateNew, onViewDetail, onEdit, onDelete }: ProjectsTableProps) {
  const {
    projects,
    importedData,
    fileInputRef,
    handleImportClick,
    handleFileChange,
    handleImport,
    setImportedData,
  } = useProjectsTable();

  // Advanced filtering
  const filterConfigs = useMemo(() => [
    { key: 'name' as keyof Project, type: 'text' as const, label: 'Project Name' },
    { key: 'code' as keyof Project, type: 'text' as const, label: 'Project Code' },
    { key: 'location' as keyof Project, type: 'text' as const, label: 'Location' }
  ], []);

  const {
    filters,
    filteredData: filteredProjects,
    updateFilter,
    clearFilters,
    activeFilterCount
  } = useAdvancedFiltering({
    data: projects,
    filterConfigs
  });

  // Table selection
  const {
    selectedIds,
    allSelected,
    selectedCount,
    toggleAll,
    toggleOne,
    handleBulkAction,
    clearSelection
  } = useTableSelection({
    data: filteredProjects,
    getId: (project) => project.id,
    onBulkAction: async (ids) => {
      // Handle bulk operations here
      console.log('Bulk action on:', ids);
      // You can add bulk delete or other operations
    }
  });

  // Memoize preview columns to prevent re-creation
  const previewColumns = useMemo(() => [
    { key: "name", label: "Name" },
    { key: "code", label: "Code" },
    { key: "location", label: "Location" },
  ], []);

  // Export columns for data export
  const exportColumns = useMemo(() => [
    { key: 'name', label: 'Project Name' },
    { key: 'code', label: 'Project Code' },
    { key: 'location', label: 'Location' }
  ], []);

  // Memoize handlers
  const handleCloseImport = useCallback(() => setImportedData(null), [setImportedData]);
  
  const handleBulkDelete = useCallback(async () => {
    if (onDelete) {
      const selectedItems = Array.from(selectedIds);
      for (const id of selectedItems) {
        onDelete(id);
      }
      clearSelection();
    }
  }, [selectedIds, onDelete, clearSelection]);

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx, .xls"
        className="hidden"
        onChange={handleFileChange}
        data-testid="import-excel-input"
      />
      
      {!!importedData && importedData.length > 0 && (
        <ImportPreviewDialog
          open={!!importedData}
          data={importedData}
          columns={previewColumns}
          onImport={handleImport}
          onClose={handleCloseImport}
        />
      )}

      <div className="flex items-center justify-between">
        <ProjectsTableHeader 
          onCreateNew={onCreateNew}
          onImportClick={handleImportClick}
        />
        <ExportButton
          data={filteredProjects}
          filename="projects"
          columns={exportColumns}
        />
      </div>

      <AdvancedFilters
        fields={filterConfigs}
        filters={filters}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        activeFilterCount={activeFilterCount}
      />

      <BulkActions
        selectedCount={selectedCount}
        onBulkDelete={onDelete ? handleBulkDelete : undefined}
        onBulkExport={() => {
          const selectedItems = filteredProjects.filter(p => selectedIds.has(p.id));
          // Handle export of selected items
          console.log('Export selected:', selectedItems);
        }}
      />

      <ProjectsTableContent
        filteredProjects={filteredProjects}
        selectedIds={selectedIds}
        allSelected={allSelected}
        onToggleAll={toggleAll}
        onToggleOne={toggleOne}
        onViewDetail={onViewDetail}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
});

export { ProjectsTable };
