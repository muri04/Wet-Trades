/**
 * Unified loading state component
 * Automatically selects the appropriate skeleton/loader based on context
 */

import { 
  LoadingSpinner, 
  PageLoader, 
  InlineLoader, 
  TableSkeleton, 
  FormSkeleton,
  DashboardSkeleton 
} from '@/shared/components';

interface LoadingStateProps {
  type: 'page' | 'table' | 'form' | 'dashboard' | 'inline' | 'spinner';
  columns?: number;
  rows?: number;
  fields?: number;
  message?: string;
  text?: string;
}

/**
 * LoadingState component - displays appropriate loading UI based on context
 * 
 * @param type - The type of loading state to display
 * @param columns - Number of columns for table skeleton
 * @param rows - Number of rows for table skeleton
 * @param fields - Number of fields for form skeleton
 * @param message - Message to display with page loader
 * @param text - Text to display with inline loader
 */
export function LoadingState({ 
  type, 
  columns = 5, 
  rows = 5, 
  fields = 4,
  message,
  text 
}: LoadingStateProps) {
  switch (type) {
    case 'page':
      return <PageLoader message={message} />;
    
    case 'table':
      return <TableSkeleton columns={columns} rows={rows} />;
    
    case 'form':
      return <FormSkeleton fields={fields} />;
    
    case 'dashboard':
      return <DashboardSkeleton />;
    
    case 'inline':
      return <InlineLoader text={text} />;
    
    case 'spinner':
    default:
      return <LoadingSpinner />;
  }
}
