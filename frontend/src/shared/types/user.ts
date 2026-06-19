
export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: 'admin' | 'user';
  roleId?: number;        // The roleID (1=Admin, 2=User)
  userRoleId?: number;    // The UserRole record ID (for PUT updates)
  department: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin?: string;
  phone?: string;
  avatar?: string;
}
