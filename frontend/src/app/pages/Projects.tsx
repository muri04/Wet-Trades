import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ProjectsTable } from '@/components/ProjectsTable';
import { ProjectForm } from '@/components/ProjectForm';
import { Project, ProjectFormData } from '@/types/project';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { PermissionGuard } from '@/components/PermissionGuard';

export function Projects() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const { addProject, updateProject, deleteProject } = useData();
  const { toast } = useToast();
  const { profile } = useAuth();
  const { canModify } = usePermissions();

  useEffect(() => {
    if (location.state?.editProject) {
      setEditingProject(location.state.editProject);
      setShowForm(true);
      navigate('/projects', { replace: true });
    }
  }, [location.state, navigate]);

  const handleCreateNew = () => {
    if (!canModify) return;
    setEditingProject(null);
    setShowForm(true);
  };

  const handleViewDetail = (id: string) => {
    navigate(`/projects/${id}`);
  };

  const handleEdit = (project: Project) => {
    if (!canModify) return;
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!canModify) return;
    await deleteProject(id);
    toast({ title: "Project deleted", description: "Deleted successfully." });
  };

  const handleSave = async (data: ProjectFormData) => {
    if (editingProject) {
      await updateProject(editingProject.id, data);
      toast({ title: "Project updated", description: "Updated successfully." });
    } else {
      await addProject(data);
      toast({ title: "Project created", description: "Created successfully." });
    }
    setShowForm(false);
    setEditingProject(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  if (showForm) {
    return (
      <ProjectForm
        project={editingProject}
        onSubmit={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <PermissionGuard permission="manage_projects">
      <ProjectsTable
        onCreateNew={canModify ? handleCreateNew : undefined}
        onViewDetail={handleViewDetail}
        onEdit={canModify ? handleEdit : undefined}
        onDelete={canModify ? handleDelete : undefined}
      />
    </PermissionGuard>
  );
}
