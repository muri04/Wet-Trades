import { useState, useMemo } from 'react';
import { Subcontract } from '@/types/subcontract';
import { useSubcontractHelpers } from './useSubcontractHelpers';
import {
  checkBasicFieldsMatch,
  checkResponsibilitiesMatch,
  checkTradeItemsMatch,
  evaluateAdvancedCondition,
} from '@/utils/subcontract/searchFilters';
import {
  filterTradeItems,
  filterTradeItemsForAdvancedSearch,
} from '@/utils/subcontract/tradeItemFilters';

interface SearchCondition {
  field: string;
  value: string;
}

export function useSubcontractSearch(subcontracts: Subcontract[]) {
  const [searchTerm, setSearchTerm] = useState('');
  const [advancedSearchConditions, setAdvancedSearchConditions] = useState<SearchCondition[]>([]);
  const { getProjectName, getProjectCode, getSubcontractorName } = useSubcontractHelpers();

  // Pure derivation — no useState for filteredData, no useEffect sync.
  const filteredData = useMemo(() => {
    // Advanced search takes precedence
    if (advancedSearchConditions.length > 0) {
      return subcontracts.map(item => {
        let hasTradeFilter = false;
        let hasItemFilter = false;
        let tradeFilterValue = '';
        let itemFilterValue = '';

        const allPass = advancedSearchConditions.every(condition => {
          if (condition.field === 'trade') { hasTradeFilter = true; tradeFilterValue = condition.value.toLowerCase(); }
          if (condition.field === 'item')  { hasItemFilter  = true; itemFilterValue  = condition.value.toLowerCase(); }
          return evaluateAdvancedCondition(item, condition, getProjectName, getProjectCode, getSubcontractorName);
        });

        if (!allPass) return null;

        if (hasTradeFilter || hasItemFilter) {
          return filterTradeItemsForAdvancedSearch(item, hasTradeFilter, hasItemFilter, tradeFilterValue, itemFilterValue);
        }
        return item;
      }).filter(Boolean) as Subcontract[];
    }

    // Simple text search
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      return subcontracts.map(item => {
        if (
          checkBasicFieldsMatch(item, searchLower, getProjectName, getProjectCode, getSubcontractorName) ||
          checkResponsibilitiesMatch(item, searchLower)
        ) return item;

        if (checkTradeItemsMatch(item, searchLower)) {
          return filterTradeItems(item, searchLower, true, true);
        }
        return null;
      }).filter(Boolean) as Subcontract[];
    }

    return subcontracts;
  }, [subcontracts, searchTerm, advancedSearchConditions, getProjectName, getProjectCode, getSubcontractorName]);

  const handleSimpleSearch = (value: string) => {
    setSearchTerm(value);
    setAdvancedSearchConditions([]);
  };

  const handleAdvancedSearch = (conditions: SearchCondition[]) => {
    setAdvancedSearchConditions(conditions);
    setSearchTerm('');
  };

  return {
    searchTerm,
    filteredData,
    handleSimpleSearch,
    handleAdvancedSearch,
  };
}
