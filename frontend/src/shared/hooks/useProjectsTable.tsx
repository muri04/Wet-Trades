import { useState, useRef } from 'react';
import { ProjectFormData } from '@/types/project';
import { useData } from '@/contexts/DataContext';
import { apiService } from '@/api/apiService';
import * as XLSX from 'xlsx';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';

export function useProjectsTable() {
  const { projects, addProject, updateProject, deleteProject } = useData();
  const [searchFilters, setSearchFilters] = useState({ name: '', code: '', location: '' });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [importedData, setImportedData] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilterChange = (field: keyof typeof searchFilters, value: string) => {
    setSearchFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => setSearchFilters({ name: '', code: '', location: '' });

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const filteredProjects = projects.filter(project => 
    project.name.toLowerCase().includes(searchFilters.name.toLowerCase()) &&
    project.code.toLowerCase().includes(searchFilters.code.toLowerCase()) &&
    project.location.toLowerCase().includes(searchFilters.location.toLowerCase())
  );

  const allSelected = filteredProjects.length > 0 && filteredProjects.every(p => selectedIds.has(p.id));

  const toggleAll = () => {
    setSelectedIds(allSelected ? new Set() : new Set(filteredProjects.map(p => p.id)));
  };

  const toggleOne = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const handleBulkDelete = async () => {
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Multiple Projects',
      message: `Are you sure you want to delete ${selectedIds.size} projects? This action cannot be undone!`
    });
    if (!confirmed) return;

    try {
      for (const id of selectedIds) await deleteProject(id);
      setSelectedIds(new Set());
    } catch (error) {
      // errors handled by context
    }
  };

  const normalizeHeader = (header: string) => {
    const key = header.trim().toLowerCase().replace(/[\s_]+/g, '');
    if (key === 'projectname') return 'name';
    if (key === 'projectcode') return 'code';
    if (key === 'projectlocation') return 'location';
    return key as keyof ProjectFormData;
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (!jsonData || jsonData.length < 2) {
        setImportedData([]);
        return;
      }

      const [rawHeaders, ...rows] = jsonData;
      const headers = rawHeaders.map((h: string) => normalizeHeader(h));
      const allowedKeys: (keyof ProjectFormData)[] = ['name', 'code', 'location'];

      const mapped = rows
        .filter(row => row.some(cell => cell !== undefined && cell !== ''))
        .map(row => {
          const out: any = {};
          headers.forEach((header: keyof ProjectFormData, idx: number) => {
            if (allowedKeys.includes(header)) out[header] = row[idx] ?? '';
          });
          return out;
        });

      setImportedData(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async (rows: ProjectFormData[]) => {
    // Single POST — all rows in one DB round-trip via POST /api/bulk/projects
    const payload = rows.map(r => ({
      Name:     r.name?.trim() ?? '',
      Code:     r.code?.trim() ?? '',
      Location: r.location?.trim() ?? '',
    }));
    await apiService.post('/api/bulk/projects', payload);
    setImportedData(null);
  };

  const handleUpdate = async (id: string, data: ProjectFormData) => {
    await updateProject(id, data);
  };

  return {
    projects,
    searchFilters,
    selectedIds,
    importedData,
    fileInputRef,
    filteredProjects,
    allSelected,
    handleFilterChange,
    clearFilters,
    handleImportClick,
    toggleAll,
    toggleOne,
    handleBulkDelete,
    handleFileChange,
    handleImport,
    handleUpdate,
    setImportedData,
  };
}
