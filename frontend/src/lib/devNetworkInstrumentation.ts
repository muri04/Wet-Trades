/**
 * DEV-ONLY: Network Request Instrumentation
 * 
 * Tracks XHR/fetch requests during initial load to verify the ≤10 request target.
 * Only activates in development mode. No-op in production.
 * 
 * Usage: Import and call `installNetworkInstrumentation()` in main.tsx
 *        Then call `logNetworkSummary()` after the app has settled.
 */

interface RequestRecord {
  url: string;
  method: string;
  timestamp: number;
}

let requests: RequestRecord[] = [];
let installed = false;

export function installNetworkInstrumentation(): void {
  if (import.meta.env.PROD || installed) return;
  installed = true;

  // Patch fetch
  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const url = typeof args[0] === 'string' 
      ? args[0] 
      : args[0] instanceof URL 
        ? args[0].toString() 
        : (args[0] as Request)?.url || '?';
    const method = (args[1]?.method || 'GET').toUpperCase();
    requests.push({ url, method, timestamp: Date.now() });
    return originalFetch.apply(this, args);
  };

  // Patch XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: any[]) {
    this.__devUrl = typeof url === 'string' ? url : url.toString();
    this.__devMethod = method.toUpperCase();
    return (originalOpen as any).apply(this, [method, url, ...rest]);
  };

  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    requests.push({
      url: (this as any).__devUrl || '?',
      method: (this as any).__devMethod || 'GET',
      timestamp: Date.now(),
    });
    return (originalSend as any).apply(this, args);
  };

  console.log(
    '%c[PERF] Network instrumentation installed. Call window.__logNetworkSummary() to view report.',
    'color: #4CAF50; font-weight: bold'
  );

  // Expose to console
  (window as any).__logNetworkSummary = logNetworkSummary;
  (window as any).__resetNetworkLog = resetNetworkLog;
}

export function logNetworkSummary(): void {
  if (import.meta.env.PROD) return;

  const apiRequests = requests.filter(r => {
    // Filter out Vite HMR, source maps, static assets
    const isStatic = /\.(js|css|ico|png|svg|woff|woff2|map)(\?|$)/.test(r.url);
    const isVite = r.url.includes('/@') || r.url.includes('__vite') || r.url.includes('node_modules');
    return !isStatic && !isVite;
  });

  const uniqueEndpoints = new Set(apiRequests.map(r => `${r.method} ${r.url.split('?')[0]}`));

  console.group('%c[PERF] Network Request Summary', 'color: #FF9800; font-weight: bold; font-size: 14px');
  console.log(`Total tracked requests: ${requests.length}`);
  console.log(`API requests (excl. static/HMR): ${apiRequests.length}`);
  console.log(`Unique endpoints: ${uniqueEndpoints.size}`);
  console.log('');

  if (apiRequests.length <= 10) {
    console.log('%c✅ TARGET MET: ≤10 API requests on initial load', 'color: #4CAF50; font-weight: bold; font-size: 13px');
  } else {
    console.log(`%c❌ TARGET MISSED: ${apiRequests.length} API requests (target: ≤10)`, 'color: #f44336; font-weight: bold; font-size: 13px');
  }

  console.log('');
  console.log('Unique endpoints:');
  uniqueEndpoints.forEach(ep => console.log(`  → ${ep}`));

  console.log('');
  console.log('All API requests (chronological):');
  apiRequests.forEach((r, i) => {
    const elapsed = i === 0 ? 0 : r.timestamp - apiRequests[0].timestamp;
    console.log(`  ${i + 1}. [+${elapsed}ms] ${r.method} ${r.url}`);
  });

  console.groupEnd();
}

export function resetNetworkLog(): void {
  requests = [];
  console.log('%c[PERF] Network log reset', 'color: #4CAF50');
}
