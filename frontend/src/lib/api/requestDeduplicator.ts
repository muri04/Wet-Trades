/**
 * In-flight request deduplicator.
 * If a GET request with the same URL+params is already pending,
 * returns the same promise instead of firing a duplicate.
 */
const pendingRequests = new Map<string, Promise<any>>();

export function deduplicateRequest<T>(
  key: string,
  requestFn: () => Promise<T>
): Promise<T> {
  const existing = pendingRequests.get(key);
  if (existing) return existing as Promise<T>;

  const promise = requestFn().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
}

/**
 * Generate a dedup key from method + url + params
 */
export function buildDedupeKey(method: string, url: string, params?: any): string {
  const paramStr = params ? JSON.stringify(params) : '';
  return `${method.toUpperCase()}:${url}:${paramStr}`;
}
