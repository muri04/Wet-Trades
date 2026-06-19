
import { SubcontractImportData } from './dataMapper';

export const validateRow = (row: SubcontractImportData, index: number): string[] => {
  const errors: string[] = [];

  const hasContractData = row['Project Name'] || row['Subcontractor Company'] || row['Type of contract'];
  if (hasContractData) {
    if (!row['Project Name']?.trim()) errors.push('Project Name is required');
    if (!row['Subcontractor Company']?.trim()) errors.push('Subcontractor Company is required');
    if (!row['Type of contract']?.trim()) errors.push('Type of contract is required');
  }

  const hasTradeData = row['Trades'] || row['Items'] || row['QTY'] || row['Rate'];
  if (hasTradeData) {
    if (!row['Trades']?.trim()) errors.push('Trades is required when trade data is present');
    if (!row['Items']?.trim()) errors.push('Items is required when trade data is present');
  }

  const qtyValue = row['QTY'];
  if (qtyValue !== undefined && qtyValue !== null && String(qtyValue).trim() !== '') {
    const qty = Number(qtyValue);
    if (isNaN(qty)) errors.push(`QTY must be a valid number, got: "${qtyValue}"`);
    else if (qty < 0) errors.push('QTY must be a non-negative number');
  }

  const rateValue = row['Rate'];
  if (rateValue !== undefined && rateValue !== null && String(rateValue).trim() !== '') {
    const rate = Number(rateValue);
    if (isNaN(rate)) errors.push(`Rate must be a valid number, got: "${rateValue}"`);
    else if (rate < 0) errors.push('Rate must be a non-negative number');
  }

  const wastageValue = row['wastage'];
  if (wastageValue !== undefined && wastageValue !== null && String(wastageValue).trim() !== '') {
    const wastage = Number(wastageValue);
    if (isNaN(wastage)) errors.push(`Wastage must be a valid number, got: "${wastageValue}"`);
    else if (wastage < 0 || wastage > 100) errors.push('Wastage must be a number between 0 and 100');
  }

  if (row['Date of Issuing']?.trim()) {
    const dateStr = row['Date of Issuing'].trim();
    const variants = [
      dateStr,
      dateStr.replace(/\//g, '-'),
      dateStr.replace(/\./g, '-'),
      dateStr.replace(/\s+/g, '-'),
    ];
    const valid = variants.some(f => {
      const d = new Date(f);
      return !isNaN(d.getTime()) && d.getFullYear() > 1900;
    });
    if (!valid) {
      errors.push(`Date of Issuing must be a valid date, got: "${dateStr}". Try YYYY-MM-DD, MM/DD/YYYY, or DD.MM.YYYY`);
    }
  }

  if (row['Type of contract']?.trim()) {
    const contractType = row['Type of contract'].trim().toLowerCase();
    if (!['subcontract', 'add', 'addendum'].includes(contractType)) {
      errors.push(`Type of contract must be subcontract, add, or addendum, got: "${row['Type of contract']}"`);
    }
  }

  return errors;
};

export const validateContractData = (row: SubcontractImportData): string[] => {
  const errors: string[] = [];

  if (!row['Project Name']?.trim()) errors.push('Project Name is required');
  if (!row['Subcontractor Company']?.trim()) errors.push('Subcontractor Company is required');
  if (!row['Type of contract']?.trim()) errors.push('Type of contract is required');

  if (row['Date of Issuing']?.trim()) {
    const dateStr = row['Date of Issuing'].trim();
    const variants = [
      dateStr,
      dateStr.replace(/\//g, '-'),
      dateStr.replace(/\./g, '-'),
      dateStr.replace(/\s+/g, '-'),
    ];
    const valid = variants.some(f => {
      const d = new Date(f);
      return !isNaN(d.getTime()) && d.getFullYear() > 1900;
    });
    if (!valid) {
      errors.push(`Invalid date format: "${dateStr}". Please use YYYY-MM-DD, MM/DD/YYYY, or DD.MM.YYYY`);
    }
  }

  if (row['Type of contract']?.trim()) {
    const contractType = row['Type of contract'].trim().toLowerCase();
    if (!['subcontract', 'add', 'addendum'].includes(contractType)) {
      errors.push(`Invalid contract type: "${row['Type of contract']}". Must be: subcontract, add, or addendum`);
    }
  }

  return errors;
};
