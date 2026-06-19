/**
 * JWT Token Decoder Utility
 * Decodes JWT tokens and extracts user claims including roles
 */

export interface TokenPayload {
  sub: string;
  exp: number;
  iat: number;
  user_id?: number;
  email?: string;
  roles?: string | Array<{
    RoleID: number;
    mainEntityID: number | null;
    permissions?: string[];
  }>;
  [key: string]: unknown;
}

/**
 * Decode a JWT token without verification
 */
export function decodeToken(token: string): TokenPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const base64Url = parts[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(window.atob(base64));
}

/**
 * Check if a token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = decodeToken(token);
    if (!payload.exp) return true;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

/**
 * Get time remaining until token expires (in milliseconds)
 */
export function getTokenTimeRemaining(token: string): number {
  try {
    const payload = decodeToken(token);
    if (!payload.exp) return 0;
    const remaining = payload.exp * 1000 - Date.now();
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}

/**
 * Extract user ID from token
 */
export function getUserIdFromToken(token: string): number | null {
  try {
    const payload = decodeToken(token);
    const candidates = [
      payload.user_id,
      payload.userId,
      payload.UserID,
      payload.uid,
      payload.id,
      payload.nameid,
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
    ];

    for (const v of candidates) {
      if (typeof v === 'number' && Number.isFinite(v)) return v;
      if (typeof v === 'string' && v.trim() && !Number.isNaN(Number(v))) return Number(v);
    }

    if (payload.sub && !Number.isNaN(Number(payload.sub))) {
      return Number(payload.sub);
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Extract roles from token
 */
export function getRolesFromToken(token: string): Array<{ RoleID: number; mainEntityID: number | null; permissions?: string[] }> {
  try {
    const payload = decodeToken(token);
    
    if (Array.isArray(payload.roles)) {
      return payload.roles;
    }
    
    if (typeof payload.roles === 'string') {
      const roleMatch = payload.roles.match(/\*:(\d+)/);
      if (roleMatch) {
        return [{
          RoleID: parseInt(roleMatch[1], 10),
          mainEntityID: null,
          permissions: []
        }];
      }
    }
    
    return [];
  } catch {
    return [];
  }
}

/**
 * Extract primary role from JWT token claims
 * Handles backend format: "*:1" = Admin, "*:2" = User
 */
export function getPrimaryRoleFromToken(token: string): string {
  try {
    const decoded = decodeToken(token);
    if (!decoded) return 'User';
    
    if (decoded.roles && typeof decoded.roles === 'string') {
      const roleMatch = decoded.roles.match(/\*:(\d+)/);
      if (roleMatch) {
        const roleId = roleMatch[1];
        if (roleId === '1') return 'Admin';
        if (roleId === '2') return 'User';
      }
    }
    
    const role = decoded.role || decoded.Role || 
                 decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    
    if (typeof role === 'string') {
      return role.toLowerCase() === 'admin' ? 'Admin' : 'User';
    }
    
    if (Array.isArray(role) && role.length > 0) {
      return (role[0] as string).toLowerCase() === 'admin' ? 'Admin' : 'User';
    }
    
    if (decoded.isAdmin === true) return 'Admin';
    
    return 'User';
  } catch {
    return 'User';
  }
}
