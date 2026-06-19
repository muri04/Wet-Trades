/**
 * Unified Error Handler
 * 
 * Re-exports from @/api/utils/errorHandler for backward compatibility.
 * Use @/api/utils/errorHandler directly for new code.
 */

export {
  handleApiError,
  withErrorHandling,
  createApiError,
  isNetworkError,
  isAuthError,
  isNotFoundError,
  type ApiError,
} from '@/api/utils/errorHandler';

import { handleApiError as _handleApiError } from '@/api/utils/errorHandler';
import { logger } from '@/shared/utils/logger';

/**
 * Log and handle API error with context (legacy helper)
 * @deprecated Use handleApiError from @/api/utils/errorHandler instead
 */
export function logApiError(error: unknown, context: string): { message: string; status?: number } {
  try {
    _handleApiError(error, context);
    return { message: 'Unknown error' }; // Never reached
  } catch (e) {
    const err = e as Error;
    return { message: err.message };
  }
}
