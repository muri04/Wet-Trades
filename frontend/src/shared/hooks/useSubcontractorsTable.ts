
import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { deleteConfirmationService } from '@/shared/contexts/DeleteConfirmationContext';

export function useSubcontractorsTable() {
  const { subcontractors, deleteSubcontractor } = useData();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('companyName');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredSubcontractors = subcontractors.filter(subcontractor => {
    if (!searchTerm) return true;
    
    const term = searchTerm.toLowerCase();
    switch (searchBy) {
      case 'companyName':
        return subcontractor.companyName.toLowerCase().includes(term);
      case 'commercialRegistration':
        return subcontractor.commercialRegistration.toLowerCase().includes(term);
      case 'taxCardNo':
        return subcontractor.taxCardNo.toLowerCase().includes(term);
      case 'representative':
        return subcontractor.representativeName.toLowerCase().includes(term);
      case 'email':
        return subcontractor.email.toLowerCase().includes(term);
      case 'phone':
        return subcontractor.phone.toLowerCase().includes(term);
      default:
        return true;
    }
  });

  const allSelected = filteredSubcontractors.length > 0 && filteredSubcontractors.every(s => selectedIds.has(s.id));

  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredSubcontractors.map(s => s.id)));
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
    // Confirm bulk deletion before proceeding
    const confirmed = await deleteConfirmationService.confirm({
      title: 'Delete Multiple Subcontractors',
      message: `Are you sure you want to delete ${selectedIds.size} subcontractors? This action cannot be undone!`
    });
    if (!confirmed) {
      console.log(`Bulk deletion of ${selectedIds.size} subcontractors was cancelled by user`);
      return;
    }

    try {
      for (const id of selectedIds) {
        await deleteSubcontractor(id);
      }

      toast({ title: "Deleted", description: "Subcontractors deleted successfully" });
      setSelectedIds(new Set());
    } catch (err) {
      toast({ title: "Error", description: "Failed to delete selected subcontractors", variant: "destructive" });
    }
  };

  return {
    searchTerm,
    setSearchTerm,
    searchBy,
    setSearchBy,
    selectedIds,
    setSelectedIds,
    filteredSubcontractors,
    allSelected,
    toggleAll,
    toggleOne,
    handleBulkDelete
  };
}
