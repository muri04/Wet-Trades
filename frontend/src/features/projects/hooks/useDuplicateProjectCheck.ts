import { useState, useCallback } from "react";
import { Project, ProjectFormData } from "@/types/project";

interface DuplicateField {
  field: string;
  label: string;
  value: string;
}

interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateProject: Project | null;
  duplicateFields: DuplicateField[];
}

export function useDuplicateProjectCheck(
  projects: Project[],
  currentProjectId?: string
) {
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResult>({
    isDuplicate: false,
    duplicateProject: null,
    duplicateFields: [],
  });

  const checkForDuplicates = useCallback(
    (data: ProjectFormData): DuplicateCheckResult => {
      const duplicateFields: DuplicateField[] = [];
      let duplicateProject: Project | null = null;

      // Filter out current project when editing
      const otherProjects = projects.filter(
        (p) => String(p.id) !== String(currentProjectId)
      );

      for (const project of otherProjects) {
        // Check code (case-insensitive)
        if (
          data.code &&
          project.code?.toLowerCase() === data.code.toLowerCase()
        ) {
          duplicateFields.push({
            field: "code",
            label: "Project Code",
            value: data.code,
          });
          duplicateProject = project;
        }

        // If we found duplicates with this project, stop checking
        if (duplicateProject) {
          break;
        }
      }

      return {
        isDuplicate: duplicateFields.length > 0,
        duplicateProject,
        duplicateFields,
      };
    },
    [projects, currentProjectId]
  );

  const validateAndCheck = useCallback(
    (data: ProjectFormData): boolean => {
      const result = checkForDuplicates(data);
      
      if (result.isDuplicate) {
        setDuplicateResult(result);
        setShowDuplicateModal(true);
        return false;
      }
      
      return true;
    },
    [checkForDuplicates]
  );

  const closeDuplicateModal = useCallback(() => {
    setShowDuplicateModal(false);
    setDuplicateResult({
      isDuplicate: false,
      duplicateProject: null,
      duplicateFields: [],
    });
  }, []);

  return {
    showDuplicateModal,
    duplicateResult,
    validateAndCheck,
    closeDuplicateModal,
  };
}
