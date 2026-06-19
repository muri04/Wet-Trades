/**
 * Centralized API Error Handler
 * Normalizes errors from various sources into consistent format
 */

import axios, { AxiosError } from 'axios';
import { logger } from '@/shared/utils/logger';

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: unknown;
}

/**
 * Extract error message from various error formats
 */
function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data;
    if (typeof responseData === 'string') {
      return responseData.substring(0, 200);
    }
    if (responseData?.message) return responseData.message;
    if (responseData?.error) return responseData.error;
    return error.message;
  }
  
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  
  return 'An unexpected error occurred';
}

/**
 * Handle API errors with consistent formatting and logging
 */
export function handleApiError(error: unknown, context?: string): never {
  const message = extractErrorMessage(error);
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const code = axios.isAxiosError(error) ? error.code : undefined;
  
  logger.error(message, error, { context, status, code });
  
  throw new Error(message);
}

/**
 * Wrap an async function with standardized error handling
 */
export function withErrorHandling<T extends unknown[], R>(
  fn: (...args: T) => Promise<R>,
  context: string
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      handleApiError(error, context);
    }
  };
}

/**
 * Create a standardized error with context
 */
export function createApiError(
  message: string,
  context?: string,
  status?: number
): Error {
  const prefix = context ? `[${context}] ` : '';
  const error = new Error(`${prefix}${message}`);
  (error as ApiError).status = status;
  return error;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response && error.code !== 'ECONNABORTED';
}

/**
 * Check if error is an authentication error (401/403)
 */
export function isAuthError(error: unknown): boolean {
  return axios.isAxiosError(error) && 
    (error.response?.status === 401 || error.response?.status === 403);
}

/**
 * Check if error is a not found error (404)
 */
export function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}
