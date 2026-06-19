const DEFAULT_API_PORT = '5042';

function isLoopbackHost(hostname: string) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

export function resolveApiBaseUrl(configuredUrl?: string) {
  if (configuredUrl?.trim()) {
    return configuredUrl.trim();
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const { hostname, protocol } = window.location;
    const scheme = protocol === 'https:' ? 'https' : 'http';

    if (!isLoopbackHost(hostname)) {
      return `${scheme}://${hostname}:${DEFAULT_API_PORT}`;
    }
  }

  return `http://localhost:${DEFAULT_API_PORT}`;
}
