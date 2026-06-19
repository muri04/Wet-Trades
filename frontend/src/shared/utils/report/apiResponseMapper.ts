import { SubcontractWithDetails } from '@/types/report';

/**
 * Maps the API response from backend (camelCase) to frontend format (snake_case)
 */
export function mapApiResponseToSubcontractDetails(apiData: any[]): SubcontractWithDetails[] {
  if (!Array.isArray(apiData)) {
    console.warn('Invalid API data format, expected array:', apiData);
    return [];
  }

  return apiData.map(item => {
    return {
      id: String(item.id ?? ''),
      contractNumber: item.contractNumber ?? item.contract_number ?? '',
      totalValue: Number(item.totalValue ?? item.total_value ?? 0),
      status: item.status ?? 'draft',
      projectId: String(item.projectId ?? item.project_id ?? ''),
      subcontractorId: String(item.subcontractorId ?? item.subcontractor_id ?? ''),
      dateOfIssuing: item.dateOfIssuing ?? item.date_of_issuing ?? '',
      projects: (item.projects ?? item.project)
        ? {
            name: item.projects?.name ?? item.project?.name ?? '',
            code: item.projects?.code ?? item.project?.code ?? '',
            location: item.projects?.location ?? item.project?.location ?? ''
          }
        : {
            name: `Project ${item.projectId ?? item.project_id ?? ''}`,
            code: '',
            location: ''
          },
      subcontractors: (item.subcontractors ?? item.subcontractor)
        ? {
            companyName:
              item.subcontractors?.companyName ??
              item.subcontractor?.company_name ??
              item.subcontractors?.company_name ??
              ''
          }
        : {
            companyName: `Subcontractor ${item.subcontractorId ?? item.subcontractor_id ?? ''}`
          },
      subcontractTradeItems: (item.subcontractTradeItems ?? item.subcontract_trade_items ?? []).map((ti: any) => ({
        quantity: Number(ti.quantity ?? 0),
        unitPrice: Number(ti.unitPrice ?? ti.unit_price ?? 0),
        totalPrice: Number(ti.totalPrice ?? ti.total_price ?? 0),
        wastagePercentage: Number(ti.wastagePercentage ?? ti.wastage_percentage ?? 0),
        tradeItemId: String(ti.tradeItemId ?? ti.trade_item_id ?? ''),
        tradeItems: (ti.tradeItems ?? ti.trade_items)
          ? {
              name: ti.tradeItems?.name ?? ti.trade_items?.name ?? 'Unknown Item',
              unit: ti.tradeItems?.unit ?? ti.trade_items?.unit ?? '',
              tradeId: ti.tradeItems?.tradeId ?? ti.trade_items?.trade_id ?? '',
              trades: {
                name: ti.tradeItems?.trades?.name ?? ti.trade_items?.trades?.name ?? 'Unknown Trade',
                category: ti.tradeItems?.trades?.category ?? ti.trade_items?.trades?.category ?? ''
              }
            }
          : {
              name: 'Unknown Item',
              unit: '',
              tradeId: '',
              trades: { name: 'Unknown Trade', category: '' }
            }
      })),
      subcontractResponsibilities: (item.subcontractResponsibilities ?? item.subcontract_responsibilities ?? []).map((resp: any) => ({
        responsibilityId: String(resp.responsibilityId ?? resp.responsibility_id ?? ''),
        responsibilities: {
          name: resp.responsibilities?.name ?? 'Unknown Responsibility'
        }
      }))
    };
  });
}
