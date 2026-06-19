import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ResponsibilityDetailView } from '@/components/ResponsibilityDetailView';
import { ResponsibilityForm } from '@/components/ResponsibilityForm';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { usePermissions } from '@/hooks/usePermissions';
import { ResponsibilityFormData, Responsibility } from '@/types/responsibility';

export function ResponsibilityDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showEditForm, setShowEditForm] = useState(false);
  
  const { responsibilities, updateResponsibility } = useData();
  const { toast } = useToast();
  const { canModify } = usePermissions();
  
  const responsibility = responsibilities.find(r => r.id === id);
  
  const handleBack = () => navigate('/responsibilities');
  
  const handleEdit = (resp: Responsibility) => {
    if (!canModify) return;
    setShowEditForm(true);
  };
  
  const handleSave = (data: ResponsibilityFormData) => {
    if (id) {
      updateResponsibility(id, data);
      toast({
        title: "Responsibility updated",
        description: "The responsibility has been updated successfully."
      });
    }
    setShowEditForm(false);
  };
  
  const handleCancel = () => setShowEditForm(false);
  
  if (!id) {
    return <div className="text-center py-12">Responsibility Not Found</div>;
  }
  
  if (showEditForm && responsibility) {
    return (
      <ResponsibilityForm
        responsibility={responsibility}
        onSubmit={handleSave}
        onCancel={handleCancel}
      />
    );
  }
  
  return (
    <ResponsibilityDetailView
      responsibilityId={id}
      onBack={handleBack}
      onEdit={canModify ? handleEdit : undefined}
    />
  );
}
