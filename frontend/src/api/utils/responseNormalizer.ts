/**
 * API Response Normalization Utilities
 * 
 * Normalizes inconsistent backend responses into predictable structures.
 * All logging is handled via the structured logger utility.
 */

import { logger } from '@/shared/utils/logger';

/**
 * Normalized list response structure
 */
export interface NormalizedListResponse<T> {
  items: T[];
  count: number;
}

/**
 * Normalized single item response
 */
export interface NormalizedItemResponse<T> {
  item: T | null;
  found: boolean;
}

/**
 * Normalized mutation response (create/update/delete)
 */
export interface NormalizedMutationResponse {
  success: boolean;
  ids: number[];
  data?: unknown;
}

/**
 * Options for response normalization
 */
interface NormalizeOptions {
  context?: string;
  throwOnEmpty?: boolean;
  defaultValue?: unknown[];
}

/**
 * Extract payload from various wrapper formats
 */
function extractPayload(response: unknown): unknown {
  if (response == null) return null;
  if (typeof response !== 'object') return response;
  
  const obj = response as Record<string, unknown>;
  
  // Handle { success: true, data: {...} } wrapper
  let payload = obj.success === true ? obj.data : response;
  
  // Handle nested data property
  if (payload && typeof payload === 'object' && 'data' in (payload as object) && !Array.isArray(payload)) {
    payload = (payload as Record<string, unknown>).data;
  }
  
  return payload;
}

/**
 * Normalizes various response formats into a consistent list structure
 */
export function normalizeListResponse<T>(
  response: unknown,
  options: NormalizeOptions = {}
): NormalizedListResponse<T> {
  const { context = 'API', throwOnEmpty = false, defaultValue = [] } = options;

  try {
    if (response == null) {
      logger.debug('Received null/undefined response', { context });
      return { items: defaultValue as T[], count: 0 };
    }

    if (typeof response !== 'object') {
      logger.debug('Received primitive response', { context, value: response });
      return { items: defaultValue as T[], count: 0 };
    }

    const payload = extractPayload(response);
    let items: T[] = [];
    let count = 0;

    if (Array.isArray(payload)) {
      items = payload as T[];
      count = items.length;
    } else if (payload && typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      items = ((obj.data ?? obj.items ?? []) as T[]);
      count = (obj.count as number) ?? items.length;
    } else {
      items = defaultValue as T[];
      count = 0;
    }

    if (throwOnEmpty && items.length === 0) {
      throw new Error(`No items found in response`);
    }

    return { items, count };
  } catch (error) {
    logger.error('Error normalizing list response', error, { context });
    if (throwOnEmpty) throw error;
    return { items: defaultValue as T[], count: 0 };
  }
}

/**
 * Normalizes response for single item retrieval (getById)
 */
export function normalizeItemResponse<T>(
  response: unknown,
  options: NormalizeOptions = {}
): NormalizedItemResponse<T> {
  const { context = 'API', throwOnEmpty = false } = options;

  try {
    if (response == null) {
      if (throwOnEmpty) throw new Error('Item not found (null response)');
      return { item: null, found: false };
    }

    if (typeof response !== 'object') {
      if (throwOnEmpty) throw new Error('Invalid item response format');
      return { item: null, found: false };
    }

    const payload = extractPayload(response);

    // Handle array response (take first item)
    if (Array.isArray(payload)) {
      const item = payload.length > 0 ? payload[0] : null;
      if (!item && throwOnEmpty) throw new Error('Item not found (empty array)');
      return { item: item as T, found: !!item };
    }

    // Handle direct object response
    if (payload && typeof payload === 'object' && Object.keys(payload).length > 0) {
      return { item: payload as T, found: true };
    }

    if (throwOnEmpty) throw new Error('Item not found');
    return { item: null, found: false };
  } catch (error) {
    logger.error('Error normalizing item response', error, { context });
    throw error;
  }
}

/**
 * Normalizes mutation response (create/update/delete)
 * 
 * Handles: { iDs: [...] }, { data: [...] }, arrays, numbers, booleans, objects
 */
export function normalizeMutationResponse(
  response: unknown,
  options: NormalizeOptions = {}
): NormalizedMutationResponse {
  const { context = 'API' } = options;

  try {
    if (response == null) {
      return { success: false, ids: [] };
    }

    const payload = extractPayload(response);
    let success = false;
    let ids: number[] = [];
    let data: unknown = undefined;

    // Helper to parse ID
    const parseId = (id: unknown): number | null => {
      if (typeof id === 'number') return id;
      const parsed = parseInt(String(id), 10);
      return isNaN(parsed) ? null : parsed;
    };

    // Helper to extract IDs from array
    const extractIds = (arr: unknown[]): number[] => {
      return arr
        .map((item: unknown) => {
          if (typeof item === 'object' && item !== null) {
            const obj = item as Record<string, unknown>;
            return parseId(obj.id ?? obj.ID);
          }
          return null;
        })
        .filter((id): id is number => id !== null);
    };

    if (payload && typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      
      // Check for iDs array (common in update responses)
      if (Array.isArray(obj.iDs)) {
        success = true;
        ids = (obj.iDs as unknown[]).map(parseId).filter((id): id is number => id !== null);
        data = payload;
      }
      // Handle { data: [...] } format
      else if (Array.isArray(obj.data)) {
        success = true;
        ids = extractIds(obj.data as unknown[]);
        data = obj.data;
      }
      // Handle direct array
      else if (Array.isArray(payload)) {
        success = true;
        ids = extractIds(payload as unknown[]);
        data = payload;
      }
      // Handle plain object (single item)
      else if (Object.keys(obj).length > 0 && !('success' in obj)) {
        success = true;
        const id = parseId(obj.id ?? obj.ID);
        if (id !== null) ids = [id];
        data = payload;
      }
    }
    // Handle primitives
    else if (typeof payload === 'number') {
      success = payload > 0;
    }
    else if (typeof payload === 'boolean') {
      success = payload;
    }
    // Handle direct array at top level
    else if (Array.isArray(payload)) {
      success = true;
      ids = extractIds(payload as unknown[]);
      data = payload;
    }

    return { success, ids, data };
  } catch (error) {
    logger.error('Error normalizing mutation response', error, { context });
    return { success: false, ids: [] };
  }
}

/**
 * Validates that a mutation was successful for specific IDs
 */
export function validateMutationSuccess(
  response: NormalizedMutationResponse,
  expectedIds: number[],
  context: string
): void {
  if (!response.success) {
    throw new Error(`Mutation failed: operation was not successful`);
  }

  // If backend returned specific IDs, validate them
  if (response.ids.length > 0) {
    for (const expectedId of expectedIds) {
      if (!response.ids.includes(expectedId)) {
        throw new Error(`Mutation validation failed: ID ${expectedId} not in response`);
      }
    }
  }
}

/**
 * Safe JSON stringify for logging (handles circular references)
 */
export function safeStringify(obj: unknown, maxLength = 500): string {
  try {
    const str = JSON.stringify(obj, null, 2);
    return str.length > maxLength ? str.substring(0, maxLength) + '...[truncated]' : str;
  } catch {
    return '[Unable to stringify object]';
  }
}
