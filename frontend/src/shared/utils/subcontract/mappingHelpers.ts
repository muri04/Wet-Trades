
import { Subcontract, TradeItem } from '@/types/subcontract';

// This utility maps a DB row to the frontend Subcontract type.
export function mapSubcontractToFrontend(dbRow: any): Subcontract {
  
  
  // Fallbacks for required fields
  const contractType = dbRow.contractType || dbRow.contract_type || 'subcontract';
  const addendumNumber = dbRow.addendumNumber || dbRow.addendum_number || undefined;
  const parentSubcontractId = dbRow.parentSubcontractId || dbRow.parent_subcontract_id || undefined;

  // Map trade items from database format to frontend format
  let tradeItems: TradeItem[] = [];
  const rawTradeItems = dbRow.tradeItems || dbRow.subcontractTradeItems || [];
  if (rawTradeItems && Array.isArray(rawTradeItems)) {
    tradeItems = rawTradeItems.map((dbTradeItem: any, index: number) => {
      
      
      // Handle multiple formats:
      // 1. From getWithTradeItems: { id, tradeItemId, quantity, ..., tradeItems: { name, unit, trades: { name } } }
      // 2. From getSubcontractById: { id, tradeItemId, quantity, ..., tradeItem: { name, unit, trade: { name } } }
      const tradeItemData = dbTradeItem.tradeItems || dbTradeItem.tradeItem || dbTradeItem.trade_items || dbTradeItem;
      const tradeData = tradeItemData?.trades || tradeItemData?.trade || {};
      
      const quantity = Number(dbTradeItem.quantity || 0);
      const unitPrice = Number(dbTradeItem.unitPrice || dbTradeItem.unit_price || 0);
      const totalPrice = Number(dbTradeItem.totalPrice || dbTradeItem.total_price || (quantity * unitPrice));
      
      // Use dbTradeItem.id (SubcontractTradeItem primary key) for uniqueness, with fallback using index
      // tradeItemId is the actual foreign key to TradeItems table (for API payloads)
      return {
        id: String(dbTradeItem.id || `${dbTradeItem.tradeItemId || dbTradeItem.trade_item_id}-${index}`),
        tradeItemId: String(dbTradeItem.tradeItemId || dbTradeItem.trade_item_id || ''),
        trade: tradeData.name || 'Unknown Trade',
        item: tradeItemData?.name || 'Unknown Item',
        unit: tradeItemData?.unit || 'Each',
        quantity,
        unitPrice,
        total: totalPrice,
        wastagePercentage: Number(dbTradeItem.wastagePercentage || dbTradeItem.wastage_percentage || 0)
      };
    });
  }

  // Map responsibilities to an array of names (strings), not objects
  // Handle multiple formats from different API endpoints
  let responsibilities: string[] = [];
  const rawResponsibilities = dbRow.responsibilities || dbRow.subcontractResponsibilities || [];
  if (rawResponsibilities && Array.isArray(rawResponsibilities)) {
    responsibilities = rawResponsibilities
      .map((respObj: any) => {
        // If it's already a string (from getWithTradeItems), use it directly
        if (typeof respObj === "string") return respObj;
        
        // Handle: { responsibility: { id, name } } from getSubcontractById
        if (respObj.responsibility && respObj.responsibility.name) {
          return respObj.responsibility.name;
        }
        
        // Handle: { responsibilities: { name } } from other formats
        if (respObj.responsibilities && respObj.responsibilities.name) {
          return respObj.responsibilities.name;
        }
        
        return undefined;
      })
      .filter(Boolean) as string[];
  }

  // Calculate total value without wastage
  // Use backend's totalValue if trade items not populated, otherwise calculate from items
  const totalValue = tradeItems.length > 0 
    ? tradeItems.reduce((sum, item) => sum + (item.total || 0), 0)
    : Number(dbRow.totalValue || dbRow.total_value || 0);

  // Map child subcontracts (addendums) recursively if present
  let childSubcontracts: Subcontract[] | undefined = undefined;
  if (dbRow.childSubcontracts && Array.isArray(dbRow.childSubcontracts) && dbRow.childSubcontracts.length > 0) {
    childSubcontracts = dbRow.childSubcontracts.map(mapSubcontractToFrontend);
  }

  const mapped: Subcontract = {
    id: String(dbRow.id || ''),
    contractNumber: dbRow.contractNumber || dbRow.contract_number || dbRow.subcontractId || dbRow.subcontract_id || '',
    projectId: String(dbRow.projectId || dbRow.project_id || ''),
    subcontractorId: String(dbRow.subcontractorId || dbRow.subcontractor_id || ''),
    tradeItems,
    responsibilities,
    totalValue, // Calculated without wastage
    status: dbRow.status || 'draft',
    startDate: dbRow.startDate || dbRow.start_date || '',
    endDate: dbRow.endDate || dbRow.end_date || '',
    dateOfIssuing: dbRow.dateOfIssuing || dbRow.date_of_issuing || '',
    description: dbRow.description || '',
    pdfUrl: dbRow.pdfUrl || dbRow.pdf_url || '',
    createdAt: dbRow.createdAt || dbRow.created_at || '',
    updatedAt: dbRow.updatedAt || dbRow.updated_at || '',
    contractType,
    addendumNumber: addendumNumber === null ? undefined : addendumNumber,
    parentSubcontractId: parentSubcontractId === null ? undefined : String(parentSubcontractId),
    childSubcontracts,
  };

  return mapped;
}

/**
 * Finds the trade item ID by tradeId and item name.
 * Used for mapping trade/item name to DB ID during subcontract save.
 */
export function findTradeItemId(tradeItems: any[], tradeId: string, itemName: string): string | undefined {
  // tradeItems: typically array of all trade items in the app [{ id, trade_id, name, ... }]
  return (tradeItems || []).find(
    (ti) => ti.tradeId === tradeId && ti.name === itemName
  )?.id;
}

/**
 * Finds the responsibility ID by name.
 * Used for mapping responsibility name to DB ID during subcontract save.
 */
export function findResponsibilityId(responsibilities: any[], responsibilityName: string): string | undefined {
  // responsibilities: typically array of all responsibilities [{ id, name, ... }]
  return (responsibilities || []).find(
    (resp) => resp.name === responsibilityName
  )?.id;
}
