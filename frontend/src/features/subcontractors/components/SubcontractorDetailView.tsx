
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Subcontractor } from '@/types/subcontractor';
import { useData } from '@/contexts/DataContext';
import { SubcontractorDetailHeader } from './detail/SubcontractorDetailHeader';
import { SubcontractorOverviewCards } from './detail/SubcontractorOverviewCards';
import { SubcontractorContactInfo } from './detail/SubcontractorContactInfo';
import { SubcontractorBusinessInfo } from './detail/SubcontractorBusinessInfo';
import { SubcontractorSubcontractsHistory } from './detail/SubcontractorSubcontractsHistory';

interface SubcontractorDetailViewProps {
  subcontractor: Subcontractor;
  onBack: () => void;
  onEdit: (subcontractor: Subcontractor) => void;
}

export function SubcontractorDetailView({ subcontractor, onBack, onEdit }: SubcontractorDetailViewProps) {
  const { subcontracts } = useData();

  // Get subcontracts for this subcontractor using the subcontractor ID
  const subcontractorProjects = subcontracts.filter(s => s.subcontractorId === subcontractor.id);
  const totalContractValue = subcontractorProjects.reduce((sum, project) => sum + (project.totalValue || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <SubcontractorDetailHeader 
        subcontractor={subcontractor} 
        onBack={onBack} 
        onEdit={onEdit} 
      />

      {/* Overview Cards */}
      <SubcontractorOverviewCards 
        totalContractValue={totalContractValue}
        totalProjects={subcontractorProjects.length}
        currentProjects={subcontractorProjects.filter(p => p.status === 'active').length}
      />

      {/* Tabs */}
      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="info">Subcontractor Info</TabsTrigger>
          <TabsTrigger value="subcontracts">Subcontracts ({subcontractorProjects.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contact Information */}
            <SubcontractorContactInfo subcontractor={subcontractor} />

            {/* Business Information */}
            <SubcontractorBusinessInfo subcontractor={subcontractor} />
          </div>
        </TabsContent>

        <TabsContent value="subcontracts" className="space-y-6">
          <SubcontractorSubcontractsHistory subcontractorProjects={subcontractorProjects} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
