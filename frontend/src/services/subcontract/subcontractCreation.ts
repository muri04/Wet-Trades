import { subcontractService, subcontractTradeItemService, subcontractResponsibilityService } from "@/services";
import { Subcontract } from "@/types/subcontract";
import {
  findTradeItemId,
  findResponsibilityId,
  generateContractId,
  validateContractIdUniqueness,
  validateAddendumFormat,
  validateSubcontractFormat,
  getNextAddendumNumber,
} from "@/utils/subcontract";
import { useToast } from "@/hooks/use-toast";

// Track generated IDs within the session to prevent duplicates during batch imports
const sessionGeneratedIds = new Set<string>();

export const createSubcontractWithTradeItems = async (
  data: Partial<Subcontract>,
  trades: any[],
  tradeItems: any[],
  toast: ReturnType<typeof useToast>["toast"],
  responsibilities: any[] = [],
  existingContracts: Subcontract[] = [],
  projects: any[] = [],
) => {
  if (!data.projectId || !data.subcontractorId) {
    const error = new Error("Project and subcontractor are required");
    toast({
      title: "Project & Subcontractor missing",
      description: "You must select a Project and Subcontractor.",
      variant: "destructive",
    });
    throw error;
  }

  // Generate contract ID if not provided or is temporary
  let contractNumber = data.contractNumber;
  let addendumNumber: string | undefined;

  if (!contractNumber || contractNumber.startsWith("SC-") || contractNumber.startsWith("TEMP-") || contractNumber === "") {
    if (data.contractType === "ADD") {
      if (!data.parentSubcontractId) {
        const error = new Error("Parent contract is required for addendums");
        toast({
          title: "Parent Contract Missing",
          description: "Please select a parent contract for this addendum.",
          variant: "destructive",
        });
        throw error;
      }

      const parentContract = existingContracts.find((c) => c.id === data.parentSubcontractId);
      if (!parentContract || !parentContract.contractNumber) {
        const error = new Error("Parent contract not found or missing contract ID");
        toast({
          title: "Parent Contract Not Found",
          description: "The selected parent contract could not be found or is missing a contract ID.",
          variant: "destructive",
        });
        throw error;
      }

      const nextAddendumNumber = await getNextAddendumNumber(parentContract.contractNumber, existingContracts);
      contractNumber = `${parentContract.contractNumber}-ADD${nextAddendumNumber}`;
      addendumNumber = nextAddendumNumber;
    } else {
      const project = projects.find((p) => p.id === data.projectId);
      if (!project || !project.code) {
        const error = new Error("Project code is required for contract ID generation");
        toast({
          title: "Project Code Missing",
          description: "The selected project doesn't have a valid project code.",
          variant: "destructive",
        });
        throw error;
      }

      contractNumber = await generateContractId(
        "subcontract",
        project.code,
        undefined,
        existingContracts,
        sessionGeneratedIds,
      );
    }

    // Validate uniqueness against both DB and session
    const allExistingIds = new Set([
      ...existingContracts.map((c) => c.contractNumber).filter(Boolean),
      ...sessionGeneratedIds,
    ]);

    if (allExistingIds.has(contractNumber)) {
      const error = new Error("Contract ID conflict detected");
      toast({
        title: "Contract ID Conflict",
        description: "Generated contract ID already exists. Please try again.",
        variant: "destructive",
      });
      throw error;
    }

    sessionGeneratedIds.add(contractNumber);
  }

  // Validate contract ID format
  if (data.contractType === "ADD") {
    if (!validateAddendumFormat(contractNumber)) {
      const error = new Error("Invalid addendum contract ID format");
      toast({
        title: "Invalid Addendum Format",
        description: "Addendum contract ID must follow format: [parent-contract-number]-ADDXX",
        variant: "destructive",
      });
      throw error;
    }
  } else {
    const project = projects.find((p) => p.id === data.projectId);
    if (project && project.code && !validateSubcontractFormat(contractNumber, project.code)) {
      const error = new Error("Invalid contract ID format");
      toast({
        title: "Invalid Contract Format",
        description: `Contract ID must follow format: ID-${project.code}-XXXX`,
        variant: "destructive",
      });
      throw error;
    }
  }

  // Prepare trade items payload
  const tradeItemsPayload = data.tradeItems && data.tradeItems.length > 0
    ? data.tradeItems
        .map((item) => ({
          tradeItemId: item.tradeItemId || item.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.total,
          wastagePercentage: item.wastagePercentage ?? 0,
        }))
        .filter((item) => item.tradeItemId)
    : [];

  // Prepare responsibilities payload
  const responsibilitiesPayload = data.responsibilities && data.responsibilities.length > 0
    ? data.responsibilities
        .map((responsibilityIdOrName) => {
          let responsibilityId: string;
          if (responsibilityIdOrName.includes("-")) {
            responsibilityId = responsibilityIdOrName;
          } else {
            responsibilityId = findResponsibilityId(responsibilities, responsibilityIdOrName) || "";
          }
          return { responsibilityId };
        })
        .filter((item) => item.responsibilityId)
    : [];

  const subcontractPayload = {
    contractNumber: contractNumber,
    projectId: parseInt(String(data.projectId), 10),
    subcontractorId: parseInt(String(data.subcontractorId), 10),
    totalValue: data.totalValue || 0,
    startDate: data.startDate,
    endDate: data.endDate,
    description: data.description || "",
    contractType: data.contractType || "subcontract",
    addendumNumber: data.contractType === "ADD" ? addendumNumber : null,
    parentSubcontractId: data.contractType === "ADD" && data.parentSubcontractId
      ? parseInt(String(data.parentSubcontractId), 10)
      : null,
    dateOfIssuing: data.dateOfIssuing || null,
    pdfUrl: data.pdfUrl || null,
    subcontractTradeItems: tradeItemsPayload,
    subcontractResponsibilities: responsibilitiesPayload,
  };

  let createdSubcontract;
  try {
    createdSubcontract = await subcontractService.create(subcontractPayload);
    createdSubcontract.contractNumber = contractNumber;
  } catch (error) {
    sessionGeneratedIds.delete(contractNumber);
    toast({
      title: "Save Failed",
      description: `Could not save subcontract: ${error instanceof Error ? error.message : "Unknown error"}`,
      variant: "destructive",
    });
    throw error;
  }

  return createdSubcontract;
};

// Clear session tracking when needed (e.g., after successful batch import)
export const clearSessionGeneratedIds = () => {
  sessionGeneratedIds.clear();
};
