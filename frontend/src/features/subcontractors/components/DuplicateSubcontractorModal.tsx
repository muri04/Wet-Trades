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
import { Subcontractor } from "@/types/subcontractor";
import { AlertTriangle, ExternalLink } from "lucide-react";

interface DuplicateField {
  field: string;
  label: string;
  value: string;
}

interface DuplicateSubcontractorModalProps {
  open: boolean;
  onClose: () => void;
  duplicateSubcontractor: Subcontractor | null;
  duplicateFields: DuplicateField[];
}

export function DuplicateSubcontractorModal({
  open,
  onClose,
  duplicateSubcontractor,
  duplicateFields,
}: DuplicateSubcontractorModalProps) {
  const navigate = useNavigate();

  if (!duplicateSubcontractor) return null;

  const handleViewSubcontractor = () => {
    onClose();
    navigate(`/subcontractors/${duplicateSubcontractor.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Duplicate Subcontractor Found
          </DialogTitle>
          <DialogDescription>
            A subcontractor with the same information already exists in the database.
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

          {/* Existing Subcontractor Info - Clickable */}
          <div 
            className="bg-muted/50 rounded-lg p-4 space-y-2 cursor-pointer hover:bg-muted/70 transition-colors border-2 border-transparent hover:border-primary/30"
            onClick={handleViewSubcontractor}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleViewSubcontractor()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-sm">Existing Subcontractor Details:</h4>
              <span className="text-xs text-primary flex items-center gap-1">
                <ExternalLink className="h-3 w-3" />
                Click to view
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Company Name:</span>
                <p className="font-medium">{duplicateSubcontractor.companyName}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Representative:</span>
                <p className="font-medium">{duplicateSubcontractor.representativeName}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Phone:</span>
                <p className="font-medium">{duplicateSubcontractor.phone || "N/A"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Secondary Phone:</span>
                <p className="font-medium">{duplicateSubcontractor.secondaryphone || "N/A"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Email:</span>
                <p className="font-medium">{duplicateSubcontractor.email || "N/A"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Commercial Reg:</span>
                <p className="font-medium">{duplicateSubcontractor.commercialRegistration || "N/A"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Tax Card No:</span>
                <p className="font-medium">{duplicateSubcontractor.taxCardNo || "N/A"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <p className="font-medium">{duplicateSubcontractor.status || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button onClick={handleViewSubcontractor} variant="default" className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            View Subcontractor
          </Button>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
