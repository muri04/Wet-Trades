import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Project } from "@/types/project";
import { AlertTriangle, ExternalLink } from "lucide-react";

interface DuplicateField {
  field: string;
  label: string;
  value: string;
}

interface DuplicateProjectModalProps {
  open: boolean;
  onClose: () => void;
  duplicateProject: Project | null;
  duplicateFields: DuplicateField[];
}

export function DuplicateProjectModal({
  open,
  onClose,
  duplicateProject,
  duplicateFields,
}: DuplicateProjectModalProps) {
  const navigate = useNavigate();

  if (!duplicateProject) return null;

  const handleViewProject = () => {
    onClose();
    navigate(`/projects/${duplicateProject.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Duplicate Project Found
          </DialogTitle>
          <DialogDescription>
            A project with the same information already exists in the database.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Duplicate Fields */}
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <h4 className="font-medium text-sm text-destructive mb-2">
              Matching Fields:
            </h4>
            <ul className="space-y-1">
              {duplicateFields.map((field, index) => (
                <li key={`${field.field}-${index}`} className="text-sm">
                  <span className="font-medium">{field.label}:</span>{" "}
                  <span className="text-muted-foreground">{field.value}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Existing Project Info - Clickable */}
          <div 
            className="bg-muted/50 rounded-lg p-4 space-y-2 cursor-pointer hover:bg-muted/70 transition-colors border-2 border-transparent hover:border-primary/30"
            onClick={handleViewProject}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleViewProject()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-sm">Existing Project Details:</h4>
              <span className="text-xs text-primary flex items-center gap-1">
                <ExternalLink className="h-3 w-3" />
                Click to view
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Project Name:</span>
                <p className="font-medium">{duplicateProject.name}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Project Code:</span>
                <p className="font-medium">{duplicateProject.code}</p>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">Location:</span>
                <p className="font-medium">{duplicateProject.location}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button onClick={handleViewProject} variant="default" className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            View Project
          </Button>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
