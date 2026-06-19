import { subcontractService, subcontractTradeItemService, subcontractResponsibilityService } from '@/services';
import { Subcontract } from '@/types/subcontract';
import { findTradeItemId, findResponsibilityId } from '@/utils/subcontract';
import { subcontractsApi } from '@/api/subcontractsApi';

export const updateSubcontractWithTradeItems = async (
  id: string,
  data: Partial<Subcontract>,
  trades: any[],
  tradeItems: any[],
  responsibilities: any[] = []
) => {
  // Step 1: Delete existing trade items and responsibilities first
  try {
    const existingTradeItems = await subcontractsApi.getSubcontractTradeItems(id);
    if (existingTradeItems.items && existingTradeItems.items.length > 0) {
      for (const item of existingTradeItems.items) {
        await subcontractsApi.deleteSubcontractTradeItem(item.id);
      }
    }

    const existingResponsibilities = await subcontractsApi.getSubcontractResponsibilities(id);
    if (existingResponsibilities.items && existingResponsibilities.items.length > 0) {
      for (const item of existingResponsibilities.items) {
        await subcontractsApi.deleteSubcontractResponsibility(item.id);
      }
    }
  } catch (error) {
    // Continue with update even if deletion fails
  }

  // Step 2: Prepare trade items payload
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

  // Step 3: Prepare responsibilities payload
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

  // Step 4: Update subcontract with new data
  const updatePayload = {
    contractNumber: data.contractNumber,
    projectId: parseInt(String(data.projectId), 10),
    subcontractorId: parseInt(String(data.subcontractorId), 10),
    status: data.status,
    totalValue: data.totalValue,
    startDate: data.startDate,
    endDate: data.endDate,
    description: data.description || '',
    contractType: data.contractType,
    addendumNumber: data.addendumNumber,
    parentSubcontractId: data.parentSubcontractId
      ? parseInt(String(data.parentSubcontractId), 10)
      : undefined,
    dateOfIssuing: data.dateOfIssuing,
    pdfUrl: data.pdfUrl,
    subcontractTradeItems: tradeItemsPayload,
    subcontractResponsibilities: responsibilitiesPayload,
  };

  await subcontractService.update(id, updatePayload);
};
