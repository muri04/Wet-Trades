/**
 * Pure utility functions for trade-item filtering.
 * NOT a hook — no useState, no useEffect, no React dependency.
 * Converted from useTradeItemFiltering.ts to eliminate unnecessary hook overhead.
 */
import { Subcontract } from '@/types/subcontract';

export function filterTradeItems(
  subcontract: Subcontract,
  searchLower: string,
  isTradeFilter: boolean,
  isItemFilter: boolean
): Subcontract {
  if (!subcontract.tradeItems?.length) return subcontract;

  const filteredTradeItems = (isTradeFilter || isItemFilter)
    ? subcontract.tradeItems.filter(tradeItem => {
        if (isTradeFilter) return tradeItem.trade?.toLowerCase().includes(searchLower) ?? false;
        if (isItemFilter)  return tradeItem.item?.toLowerCase().includes(searchLower) ?? false;
        return false;
      })
    : subcontract.tradeItems;

  return { ...subcontract, tradeItems: filteredTradeItems };
}

export function filterTradeItemsForAdvancedSearch(
  item: Subcontract,
  hasTradeFilter: boolean,
  hasItemFilter: boolean,
  tradeFilterValue: string,
  itemFilterValue: string
): Subcontract {
  let filteredTradeItems = item.tradeItems ?? [];

  if (hasTradeFilter && hasItemFilter) {
    filteredTradeItems = filteredTradeItems.filter(ti =>
      ti.trade?.toLowerCase().includes(tradeFilterValue) &&
      ti.item?.toLowerCase().includes(itemFilterValue)
    );
  } else if (hasTradeFilter) {
    filteredTradeItems = filteredTradeItems.filter(ti =>
      ti.trade?.toLowerCase().includes(tradeFilterValue)
    );
  } else if (hasItemFilter) {
    filteredTradeItems = filteredTradeItems.filter(ti =>
      ti.item?.toLowerCase().includes(itemFilterValue)
    );
  }

  return { ...item, tradeItems: filteredTradeItems };
}
