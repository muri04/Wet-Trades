import { useState, useCallback } from "react";
import { Subcontractor, SubcontractorFormData } from "@/types/subcontractor";

interface DuplicateField {
  field: string;
  label: string;
  value: string;
}

interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateSubcontractor: Subcontractor | null;
  duplicateFields: DuplicateField[];
}

export function useDuplicateCheck(
  subcontractors: Subcontractor[],
  currentSubcontractorId?: string
) {
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResult>({
    isDuplicate: false,
    duplicateSubcontractor: null,
    duplicateFields: [],
  });

  const checkForDuplicates = useCallback(
    (data: SubcontractorFormData): DuplicateCheckResult => {
      const duplicateFields: DuplicateField[] = [];
      let duplicateSubcontractor: Subcontractor | null = null;

      // Filter out current subcontractor when editing
      const otherSubcontractors = subcontractors.filter(
        (s) => s.id !== currentSubcontractorId
      );

      for (const subcontractor of otherSubcontractors) {
        // Check phone against both phone and secondaryphone
        if (data.phone) {
          if (subcontractor.phone === data.phone) {
            duplicateFields.push({
              field: "phone",
              label: "Phone",
              value: data.phone,
            });
            duplicateSubcontractor = subcontractor;
          }
          if (subcontractor.secondaryphone === data.phone) {
            duplicateFields.push({
              field: "phone",
              label: "Phone (matches Secondary Phone)",
              value: data.phone,
            });
            duplicateSubcontractor = subcontractor;
          }
        }

        // Check secondary phone against both phone and secondaryphone
        if (data.secondaryphone) {
          if (subcontractor.secondaryphone === data.secondaryphone) {
            duplicateFields.push({
              field: "secondaryphone",
              label: "Secondary Phone",
              value: data.secondaryphone,
            });
            duplicateSubcontractor = subcontractor;
          }
          if (subcontractor.phone === data.secondaryphone) {
            duplicateFields.push({
              field: "secondaryphone",
              label: "Secondary Phone (matches Phone)",
              value: data.secondaryphone,
            });
            duplicateSubcontractor = subcontractor;
          }
        }

        // Check email (case-insensitive)
        if (
          data.email &&
          subcontractor.email?.toLowerCase() === data.email.toLowerCase()
        ) {
          duplicateFields.push({
            field: "email",
            label: "Email",
            value: data.email,
          });
          duplicateSubcontractor = subcontractor;
        }

        // Check commercial registration
        if (
          data.commercialRegistration &&
          subcontractor.commercialRegistration === data.commercialRegistration
        ) {
          duplicateFields.push({
            field: "commercialRegistration",
            label: "Commercial Registration",
            value: data.commercialRegistration,
          });
          duplicateSubcontractor = subcontractor;
        }

        // Check tax card number
        if (data.taxCardNo && subcontractor.taxCardNo === data.taxCardNo) {
          duplicateFields.push({
            field: "taxCardNo",
            label: "Tax Card No",
            value: data.taxCardNo,
          });
          duplicateSubcontractor = subcontractor;
        }

        // If we found duplicates with this subcontractor, stop checking
        if (duplicateSubcontractor) {
          break;
        }
      }

      return {
        isDuplicate: duplicateFields.length > 0,
        duplicateSubcontractor,
        duplicateFields,
      };
    },
    [subcontractors, currentSubcontractorId]
  );

  const validateAndCheck = useCallback(
    (data: SubcontractorFormData): boolean => {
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
      duplicateSubcontractor: null,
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
