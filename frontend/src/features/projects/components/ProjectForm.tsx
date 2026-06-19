import React, { useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import { Project, ProjectFormData } from '@/types/project';
import { usePersistentFormState } from '@/hooks/persistent-form';
import { useProjects } from '@/hooks/useProjects';
import { useDuplicateProjectCheck } from '../hooks/useDuplicateProjectCheck';
import { DuplicateProjectModal } from './DuplicateProjectModal';

interface ProjectFormProps {
  project?: Project | null;
  onSubmit: (data: ProjectFormData) => void;
  onCancel: () => void;
}

export function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
  const isEditing = Boolean(project);
  const { projects } = useProjects();

  const initialValues: ProjectFormData = {
    name: '',
    code: '',
    location: '',
  };

  const { formValues, handleChange, getInputProps, resetForm } = usePersistentFormState<ProjectFormData>(
    initialValues,
    { customKey: `project-form-${project?.id ?? 'new'}`, storageType: 'localStorage' }
  );

  const {
    showDuplicateModal,
    duplicateResult,
    validateAndCheck,
    closeDuplicateModal,
  } = useDuplicateProjectCheck(projects, project?.id);

  const initializedProjectIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    // initialize fields only when the project id changes (or first time project appears)
    if (!project) return;
    const projId = String(project.id ?? '');
    if (initializedProjectIdRef.current === projId) return;

    handleChange('name', project.name);
    handleChange('code', project.code);
    handleChange('location', project.location);

    initializedProjectIdRef.current = projId;
  }, [project?.id]); // depend only on project id

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for duplicates before submitting
    if (!validateAndCheck(formValues)) {
      return;
    }
    
    try {
      await onSubmit(formValues); // onSubmit should call update mutation
      // on success: reset and close
      resetForm?.();
      onCancel();
    } catch (err) {
      console.error('Form submission error:', err);
      // show user error if desired
    }
  };

  const handleCancel = () => {
    onCancel();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{isEditing ? 'Edit Project' : 'Add New Project'}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  {...getInputProps('name')}
                  id="name"
                  placeholder="Enter project name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Project Code *</Label>
                <Input
                  {...getInputProps('code')}
                  id="code"
                  placeholder="Enter project code"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  {...getInputProps('location')}
                  id="location"
                  placeholder="Enter project location"
                  required
                />
              </div>
            </div>

            <div className="flex gap-2 pt-6">
              <Button type="submit">{isEditing ? 'Update Project' : 'Create Project'}</Button>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Duplicate Project Modal */}
      <DuplicateProjectModal
        open={showDuplicateModal}
        onClose={closeDuplicateModal}
        duplicateProject={duplicateResult.duplicateProject}
        duplicateFields={duplicateResult.duplicateFields}
      />
    </div>
  );
}
