import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ChevronRight, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import type { ProjectInsight } from '@/api/dashboardApi';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'on-track':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'at-risk':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'delayed':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'on-track':
      return <CheckCircle className="h-3 w-3" />;
    case 'at-risk':
      return <AlertCircle className="h-3 w-3" />;
    case 'delayed':
      return <Clock className="h-3 w-3" />;
    default:
      return null;
  }
};

function formatCurrency(value: number): string {
  if (value >= 1000000) return `EGP ${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `EGP ${(value / 1000).toFixed(0)}K`;
  return `EGP ${value.toFixed(0)}`;
}

interface QuickInsightsProps {
  insights: ProjectInsight[];
}

export function QuickInsights({ insights }: QuickInsightsProps) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Project Status</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>
          View All <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No projects found
          </p>
        ) : (
          insights.map((project) => (
            <div 
              key={project.id} 
              className="space-y-2 cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-colors -mx-2"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm">{project.name}</h4>
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ${getStatusColor(project.status)} flex items-center gap-1`}
                  >
                    {getStatusIcon(project.status)}
                    {project.status.replace('-', ' ')}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  {project.progress}%
                </span>
              </div>
              
              <Progress value={project.progress} className="h-2" />
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{project.subcontractsCount} subcontracts</span>
                <span>{formatCurrency(project.totalValue)}</span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}