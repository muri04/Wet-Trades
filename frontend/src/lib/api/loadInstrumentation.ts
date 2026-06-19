/**
 * Lightweight dev-only instrumentation to count initial load requests.
 * Logs a single summary after the page settles with unique endpoint list.
 */

let requestCount = 0;
let totalBytes = 0;
const startTime = performance.now();
let settled = false;
const endpoints = new Set<string>();

export function trackRequest(url: string, size?: number) {
  if (settled || !import.meta.env.DEV) return;
  requestCount++;
  if (size) totalBytes += size;
  // Extract path without query params for grouping
  try {
    const path = new URL(url, window.location.origin).pathname;
    endpoints.add(path);
  } catch {
    endpoints.add(url);
  }
}

export function finishLoadTracking() {
  if (settled || !import.meta.env.DEV) return;
  settled = true;
  const elapsed = Math.round(performance.now() - startTime);
  const kb = (totalBytes / 1024).toFixed(1);
  const status = requestCount <= 10 ? '✅' : '⚠️';
  
  console.log(
    `%c📊 Initial Load Summary ${status}`,
    'color: #4CAF50; font-weight: bold; font-size: 14px;'
  );
  console.log(
    `%c   Requests: ${requestCount} | Payload: ~${kb}KB | Time: ${elapsed}ms`,
    'color: #4CAF50;'
  );
  if (endpoints.size > 0) {
    console.log(
      `%c   Unique endpoints (${endpoints.size}): ${[...endpoints].join(', ')}`,
      'color: #888;'
    );
  }
  if (requestCount > 10) {
    console.warn(`⚠️ Target is ≤10 requests on initial load, got ${requestCount}. Check for duplicate fetches.`);
  }
}

// Auto-finish after page settles (5s after load)
if (import.meta.env.DEV) {
  setTimeout(finishLoadTracking, 5000);
}
