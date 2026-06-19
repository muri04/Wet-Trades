import { useState, useMemo } from 'react';

interface FilterConfig<T> {
  key: keyof T;
  type: 'text' | 'select' | 'date' | 'number';
  label: string;
  options?: { value: string; label: string; }[];
  matcher?: (value: any, filterValue: string) => boolean;
}

interface UseAdvancedFilteringProps<T> {
  data: T[];
  filterConfigs: FilterConfig<T>[];
  defaultFilters?: Record<string, string>;
}

export function useAdvancedFiltering<T>({ 
  data, 
  filterConfigs, 
  defaultFilters = {} 
}: UseAdvancedFilteringProps<T>) {
  const [filters, setFilters] = useState<Record<string, string>>(defaultFilters);

  const filteredData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.filter(item => {
      return filterConfigs.every(config => {
        const filterValue = filters[config.key as string];
        if (!filterValue) return true;

        const itemValue = item[config.key];
        
        // Use custom matcher if provided
        if (config.matcher) {
          return config.matcher(itemValue, filterValue);
        }

        // Default matching logic
        switch (config.type) {
          case 'text':
            return String(itemValue || '')
              .toLowerCase()
              .includes(filterValue.toLowerCase());
          
          case 'select':
            return String(itemValue) === filterValue;
          
          case 'number':
            return Number(itemValue) === Number(filterValue);
          
          case 'date':
            // Simple date matching - can be enhanced
            return String(itemValue).includes(filterValue);
          
          default:
            return true;
        }
      });
    });
  }, [data, filters, filterConfigs]);

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters(defaultFilters);
  };

  const clearFilter = (key: string) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  };

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some(value => value && value.trim() !== '');
  }, [filters]);

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter(value => value && value.trim() !== '').length;
  }, [filters]);

  return {
    filters,
    filteredData,
    updateFilter,
    clearFilters,
    clearFilter,
    hasActiveFilters,
    activeFilterCount,
    setFilters
  };
}