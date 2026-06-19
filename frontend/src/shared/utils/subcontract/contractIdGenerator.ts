
import { Subcontract } from '@/types/subcontract';

/**
 * Generates the next addendum number for a given parent contract.
 * Format: ADD01, ADD02, etc.
 */
export async function getNextAddendumNumber(
  parentContractNumber: string,
  existingContracts: Subcontract[] = []
): Promise<string> {
  const addendumPattern = new RegExp(
    `^${parentContractNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-ADD(\\d{2})$`
  );

  const existingAddendums = existingContracts.filter(contract =>
    contract.contractNumber?.match(addendumPattern) && contract.contractType === 'ADD'
  );

  let maxAddendumNumber = 0;
  existingAddendums.forEach(contract => {
    const match = contract.contractNumber?.match(addendumPattern);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxAddendumNumber) maxAddendumNumber = n;
    }
  });

  return (maxAddendumNumber + 1).toString().padStart(2, '0');
}

/**
 * Generates a unique contract ID.
 * - Subcontract: `ID-[project-code]-XXXX`
 * - Addendum:    `[parent-contract-number]-ADDXX`
 */
export async function generateContractId(
  contractType: 'subcontract' | 'ADD',
  projectCode: string,
  parentSubcontractId?: string,
  existingContracts: Subcontract[] = [],
  generatedIdsInSession: Set<string> = new Set()
): Promise<string> {
  if (contractType === 'ADD') {
    if (!parentSubcontractId) {
      throw new Error('Parent contract ID is required for addendums');
    }

    const parentContract = existingContracts.find(c => c.id === parentSubcontractId);
    if (!parentContract?.contractNumber) {
      throw new Error('Parent contract not found or missing contract ID');
    }

    const nextAddendumNumber = await getNextAddendumNumber(
      parentContract.contractNumber, existingContracts
    );
    return `${parentContract.contractNumber}-ADD${nextAddendumNumber}`;
  }

  // Regular subcontract: find highest existing sequential number for this project
  const projectPattern = `ID-${projectCode}-`;
  const allProjectIds = new Set<string>();

  existingContracts.forEach(c => {
    if (c.contractNumber?.startsWith(projectPattern) && c.contractType === 'subcontract') {
      allProjectIds.add(c.contractNumber);
    }
  });
  generatedIdsInSession.forEach(id => {
    if (id.startsWith(projectPattern)) allProjectIds.add(id);
  });

  let maxNumber = 0;
  const seqPattern = new RegExp(
    `^ID-${projectCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-(\\d{4})$`
  );
  allProjectIds.forEach(id => {
    const match = id.match(seqPattern);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNumber) maxNumber = n;
    }
  });

  const nextNumber = (maxNumber + 1).toString().padStart(4, '0');
  return `ID-${projectCode}-${nextNumber}`;
}
