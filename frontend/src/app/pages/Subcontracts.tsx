
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SubcontractTable } from '@/components/SubcontractTable';
import { SubcontractStepper } from '@/components/SubcontractStepper';
import { useToast } from '@/hooks/use-toast';
import { useData } from '@/contexts/DataContext';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';

function SubcontractsContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showStepper, setShowStepper] = useState(false);
  const [reportFilters, setReportFilters] = useState<any>(null);
  const { addSubcontract, triggerHeavyLoad } = useData();
  const { toast } = useToast();

  const canModify = true; // UI shows all, backend enforces actual access

  // Trigger the heavy subcontracts load (with trade items + responsibilities).
  // This is the ONLY place that requests the full nested payload.
  useEffect(() => {
    triggerHeavyLoad();
  }, []);

  useEffect(() => {
    setReportFilters(null);
    try {
      const searchParams = new URLSearchParams(location.search);
      const filters: any = {};
      
      if (searchParams.get('month'))       filters.month = searchParams.get('month');
      if (searchParams.get('year'))        filters.year = searchParams.get('year');
      if (searchParams.get('location'))    filters.location = searchParams.get('location');
      if (searchParams.get('trades'))      filters.trades = searchParams.get('trades');
      if (searchParams.get('projectName')) filters.projectName = decodeURIComponent(searchParams.get('projectName') || '');
      if (searchParams.get('projectCode')) filters.projectCode = searchParams.get('projectCode');
      if (searchParams.get('facilities')) {
        try {
          const facilitiesParam = decodeURIComponent(searchParams.get('facilities') || '');
          if (facilitiesParam?.startsWith('[') && facilitiesParam.endsWith(']')) {
            filters.facilities = JSON.parse(facilitiesParam);
          } else if (facilitiesParam) {
            filters.facilities = facilitiesParam.split(',').filter((f: string) => f.trim());
          } else {
            filters.facilities = [];
          }
        } catch {
          filters.facilities = [];
        }
      }
      
      if (Object.keys(filters).length > 0) {
        setReportFilters(filters);
      }
    } catch {
      setReportFilters(null);
    }
  }, [location.search]);

  const handleCreateNew = () => {
    if (!canModify) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to create subcontracts",
        variant: "destructive"
      });
      return;
    }
    setShowStepper(true);
  };

  const handleViewDetail = (subcontractId: string) => {
    navigate(`/subcontracts/${subcontractId}`);
  };

  const handleSaveSubcontract = async (data: any) => {
    try {
      await addSubcontract(data);
      setShowStepper(false);
    } catch {
      // Error handling is done in the hook
    }
  };

  if (showStepper) {
    return (
      <SubcontractStepper
        onSave={handleSaveSubcontract}
        onClose={() => setShowStepper(false)}
      />
    );
  }

  return (
    <SubcontractTable 
      onCreateNew={canModify ? handleCreateNew : undefined}
      onViewDetail={handleViewDetail}
      reportFilters={reportFilters}
    />
  );
}

export function Subcontracts() {
  return (
    <PageErrorBoundary pageName="Subcontracts">
      <SubcontractsContent />
    </PageErrorBoundary>
  );
}
