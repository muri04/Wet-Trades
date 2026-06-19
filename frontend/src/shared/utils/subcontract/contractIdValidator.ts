
import { Subcontract } from '@/types/subcontract';

/**
 * Validates that a contract ID is unique among existing contracts.
 */
export function validateContractIdUniqueness(
  contractNumber: string,
  existingContracts: Subcontract[]
): boolean {
  return !existingContracts.some(c => c.contractNumber === contractNumber);
}

/**
 * Validates addendum contract ID format.
 * Expected format: [parent-contract-number]-ADDXX  (e.g. ID-0504-0001-ADD01)
 */
export function validateAddendumFormat(contractNumber: string): boolean {
  return /^.+-ADD\d{2}$/.test(contractNumber);
}

/**
 * Validates regular subcontract ID format.
 * Expected format: ID-[project-code]-XXXX  (e.g. ID-0504-0001)
 */
export function validateSubcontractFormat(contractNumber: string, projectCode: string): boolean {
  const pattern = new RegExp(`^ID-${projectCode}-\\d{4}$`);
  return pattern.test(contractNumber);
}
