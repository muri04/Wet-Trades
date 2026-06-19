
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SubcontractDetailView } from '@/components/SubcontractDetailView';
import { SubcontractEditModal } from '@/components/subcontract/SubcontractEditModal';
import { useData } from '@/contexts/DataContext';
import { subcontractsApi } from '@/api/subcontractsApi';
import { mapSubcontractToFrontend } from '@/utils/subcontract';

export function SubcontractDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { updateSubcontract } = useData();
  const [showEditModal, setShowEditModal] = useState(false);

  // Fetch individual subcontract with childSubcontracts included
  const { data: subcontract, isLoading, error } = useQuery({
    queryKey: ['subcontract', id],
    queryFn: async () => {
      if (!id) throw new Error('No subcontract ID provided');
      const raw = await subcontractsApi.getSubcontractById(id);
      return mapSubcontractToFrontend(raw);
    },
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });

  const handleBack = () => {
    navigate('/subcontracts');
  };

  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handleSaveEdit = async (subcontractId: string, data: any) => {
    await updateSubcontract(subcontractId, data);
    setShowEditModal(false);
  };

  if (!id) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">Contract Not Found</h2>
        <p className="text-muted-foreground">The requested contract could not be found.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading subcontract details...</p>
      </div>
    );
  }

  if (error || !subcontract) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-2">Contract Not Found</h2>
        <p className="text-muted-foreground">The requested contract could not be found.</p>
      </div>
    );
  }

  return (
    <>
      <SubcontractDetailView
        subcontract={subcontract}
        onBack={handleBack}
        onEdit={handleEdit}
      />
      
      {showEditModal && (
        <SubcontractEditModal
          subcontract={subcontract}
          open={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveEdit}
        />
      )}
    </>
  );
}
