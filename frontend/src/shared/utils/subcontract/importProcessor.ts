
import { useToast } from '@/hooks/use-toast';
import { SubcontractImportData, groupByContract } from './dataMapper';
import { validateRow, validateContractData } from './importValidator';
import { generateContractId } from './contractIdGenerator';

export const processImportData = async (
  data: SubcontractImportData[],
  addSubcontract: (data: any) => Promise<any>,
  projects: any[],
  subcontractors: any[],
  toast: ReturnType<typeof useToast>['toast']
) => {
  let successCount = 0;
  let errorCount = 0;
  const errors: string[] = [];
  const generatedContractIds = new Set<string>();

  const contractGroups = groupByContract(data);

  for (const [groupKey, groupData] of Object.entries(contractGroups)) {
    try {
      const contractRow = groupData[0];

      const contractErrors = validateContractData(contractRow);
      if (contractErrors.length > 0) {
        errorCount++;
        errors.push(`Contract "${groupKey}": ${contractErrors.join(', ')}`);
        continue;
      }

      // Find project
      const projectName = contractRow['Project Name'].trim();
      const project = projects.find(p =>
        p.name && p.name.toLowerCase().trim() === projectName.toLowerCase()
      );
      if (!project) {
        errorCount++;
        errors.push(`Contract "${groupKey}": Project "${projectName}" not found`);
        continue;
      }
      if (!project.code) {
        errorCount++;
        errors.push(`Contract "${groupKey}": Project "${projectName}" is missing a project code`);
        continue;
      }

      // Find subcontractor
      const subcontractorName = contractRow['Subcontractor Company'].trim();
      const subcontractor = subcontractors.find(s =>
        s.companyName && s.companyName.toLowerCase().trim() === subcontractorName.toLowerCase()
      );
      if (!subcontractor) {
        errorCount++;
        errors.push(`Contract "${groupKey}": Subcontractor "${subcontractorName}" not found`);
        continue;
      }

      // Build trade items list
      const tradeItemsList = [];
      let hasValidTradeItems = false;
      const rowErrors: string[] = [];

      for (let i = 0; i < groupData.length; i++) {
        const row = groupData[i];

        if (!row['Trades'] && !row['Items'] && !row['QTY'] && !row['Rate']) continue;

        const rowValidationErrors = validateRow(row, i + 1);
        if (rowValidationErrors.length > 0) {
          rowErrors.push(`Row ${i + 1}: ${rowValidationErrors.join(', ')}`);
          continue;
        }

        const quantity = Number(row['QTY']) || 1;
        const unitPrice = Number(row['Rate']) || 0;
        const wastage = Number(row['wastage']) || 0;

        tradeItemsList.push({
          id: `imported-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
          trade: row['Trades'].trim(),
          item: row['Items'].trim(),
          unit: 'unit',
          quantity,
          unitPrice,
          total: quantity * unitPrice,
          wastagePercentage: wastage,
        });
        hasValidTradeItems = true;
      }

      if (!hasValidTradeItems) {
        errorCount++;
        const msg = rowErrors.length > 0
          ? `No valid trade items. Errors: ${rowErrors.join('; ')}`
          : 'No valid trade items found';
        errors.push(`Contract "${groupKey}": ${msg}`);
        continue;
      }

      const totalValue = tradeItemsList.reduce((sum, item) => sum + item.total, 0);

      const responsibilityList = contractRow['Responsibilities']
        ? contractRow['Responsibilities'].split(',').map(r => r.trim()).filter(Boolean)
        : [];

      // Parse date
      let dateOfIssuing = new Date().toISOString().split('T')[0];
      if (contractRow['Date of Issuing']?.trim()) {
        const dateStr = contractRow['Date of Issuing'].trim();
        const variants = [dateStr, dateStr.replace(/\//g, '-'), dateStr.replace(/\./g, '-'), dateStr.replace(/\s+/g, '-')];
        for (const f of variants) {
          const d = new Date(f);
          if (!isNaN(d.getTime()) && d.getFullYear() > 1900) {
            dateOfIssuing = d.toISOString().split('T')[0];
            break;
          }
        }
      }

      // Normalize contract type
      let contractType: 'subcontract' | 'ADD' = 'subcontract';
      if (contractRow['Type of contract']) {
        const t = contractRow['Type of contract'].trim().toLowerCase();
        if (t === 'add' || t === 'addendum') contractType = 'ADD';
      }

      // Generate a unique temp ID; the creation service replaces it with the real sequential ID
      let uniqueContractId = '';
      let attempts = 0;
      do {
        if (++attempts > 100) throw new Error('Failed to generate unique temp contract ID');
        uniqueContractId = `TEMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      } while (generatedContractIds.has(uniqueContractId));
      generatedContractIds.add(uniqueContractId);

      const subcontractData = {
        project: project.id,
        subcontractor: subcontractor.id,
        tradeItems: tradeItemsList,
        responsibilities: responsibilityList,
        totalValue,
        status: 'draft' as const,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        dateOfIssuing,
        description: `Imported ${contractType === 'ADD' ? 'addendum' : 'subcontract'} for ${project.name} with ${subcontractor.companyName}`,
        contractType,
        parentSubcontractId: undefined,
      };

      const result = await addSubcontract(subcontractData);
      if (result?.subcontractId) generatedContractIds.add(result.subcontractId);
      successCount++;

    } catch (error) {
      errorCount++;
      const msg = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`Contract "${groupKey}": ${msg}`);
    }
  }

  if (successCount > 0) {
    toast({
      title: 'Import completed',
      description: `Successfully imported ${successCount} subcontract(s)${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
    });
  }

  if (errors.length > 0) {
    const preview = errors.slice(0, 3).join('\n');
    const more = errors.length > 3 ? `\n...and ${errors.length - 3} more errors` : '';
    toast({
      title: 'Import errors',
      description: `${errorCount} contracts failed:\n${preview}${more}`,
      variant: 'destructive',
    });
  }
};
