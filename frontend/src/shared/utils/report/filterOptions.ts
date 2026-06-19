
import { SubcontractWithDetails, FilterOptions } from '@/types/report';

export function generateFilterOptions(subcontracts: SubcontractWithDetails[]): FilterOptions {
  const months = ['All', 'January', 'February', 'March', 'April', 'May', 'June', 
                 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const years = [...new Set(subcontracts
    .map(s => s.dateOfIssuing ? new Date(s.dateOfIssuing).getFullYear().toString() : '2024')
    .filter(Boolean)
  )].sort();
  
  const locations = [...new Set(subcontracts
    .map(s => s.projects?.location)
    .filter(Boolean)
  )];
  
  const trades = [...new Set(subcontracts
    .flatMap(s => s.subcontractTradeItems?.map(item => item.tradeItems?.trades?.name))
    .filter(Boolean)
  )];
  
  const projectNames = [...new Set(subcontracts
    .map(s => s.projects?.name)
    .filter(Boolean)
  )];
  
  const projectCodes = [...new Set(subcontracts
    .map(s => s.projects?.code)
    .filter(Boolean)
  )];

  const facilities = [...new Set(subcontracts
    .flatMap(s => s.subcontractResponsibilities?.map(resp => resp.responsibilities?.name))
    .filter(Boolean)
  )];

  const quarters = ['All', 'Q1', 'Q2', 'Q3', 'Q4'];

  return {
    months,
    quarters,
    years: ['All', ...years],
    locations: ['All', ...locations],
    trades: ['All', ...trades],
    projectNames: ['All', ...projectNames],
    projectCodes: ['All', ...projectCodes],
    presentDataOptions: ['By Project', 'By Location'],
    facilities: ['All', ...facilities]
  };
}
