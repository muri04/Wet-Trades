/**
 * Pure utility functions for subcontract text search matching.
 * NOT a hook — converted from useSearchFiltering.ts hook.
 * Callers pass projectMap/subcontractorMap directly instead of calling a hook.
 */
import { Subcontract } from '@/types/subcontract';

interface SearchCondition {
  field: string;
  value: string;
}

export function checkBasicFieldsMatch(
  item: Subcontract,
  searchLower: string,
  getProjectName: (id: string) => string,
  getProjectCode: (id: string) => string,
  getSubcontractorName: (id: string) => string
): boolean {
  return (
    item.contractNumber.toLowerCase().includes(searchLower) ||
    getProjectName(item.projectId).toLowerCase().includes(searchLower) ||
    getProjectCode(item.projectId).toLowerCase().includes(searchLower) ||
    getSubcontractorName(item.subcontractorId).toLowerCase().includes(searchLower)
  );
}

export function checkResponsibilitiesMatch(item: Subcontract, searchLower: string): boolean {
  return (
    item.responsibilities?.some(r => r?.toLowerCase().includes(searchLower)) ?? false
  );
}

export function checkTradeItemsMatch(item: Subcontract, searchLower: string): boolean {
  return (
    item.tradeItems?.some(ti =>
      ti.trade?.toLowerCase().includes(searchLower) ||
      ti.item?.toLowerCase().includes(searchLower)
    ) ?? false
  );
}

export function evaluateAdvancedCondition(
  item: Subcontract,
  condition: SearchCondition,
  getProjectName: (id: string) => string,
  getProjectCode: (id: string) => string,
  getSubcontractorName: (id: string) => string
): boolean {
  const conditionLower = condition.value.toLowerCase();
  switch (condition.field) {
    case 'contractNumber':
      return item.contractNumber.toLowerCase().includes(conditionLower);
    case 'project':
      return getProjectName(item.projectId).toLowerCase().includes(conditionLower);
    case 'projectCode':
      return getProjectCode(item.projectId).toLowerCase().includes(conditionLower);
    case 'subcontractor':
      return getSubcontractorName(item.subcontractorId).toLowerCase().includes(conditionLower);
    case 'trade':
      return item.tradeItems?.some(ti => ti.trade?.toLowerCase().includes(conditionLower)) ?? false;
    case 'item':
      return item.tradeItems?.some(ti => ti.item?.toLowerCase().includes(conditionLower)) ?? false;
    case 'responsibilities':
      return item.responsibilities?.some(r => r?.toLowerCase().includes(conditionLower)) ?? false;
    case 'status':
      return item.status.toLowerCase().includes(conditionLower);
    default:
      return false;
  }
}
