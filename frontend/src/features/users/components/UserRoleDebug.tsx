/**
 * USER ROLE DEBUG COMPONENT - DISABLED
 * 
 * This component is disabled because frontend role management is no longer used.
 * All roles are managed by the backend via the UserRole table.
 * 
 * To debug user roles, use backend endpoints:
 * - GET /UserRole?UserID={id} - Get user's roles
 * - GET /Role - Get all available roles
 */

// import { useAuth } from '@/hooks/useAuth';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function UserRoleDebug() {
  return (
    <div className="max-w-md mx-auto mt-4 p-4 border rounded">
      <h3 className="font-semibold mb-2">User Role Debugging - Disabled</h3>
      <p className="text-sm text-muted-foreground">
        Frontend role management has been disabled for security.
        All roles are now managed exclusively by the backend.
      </p>
      <p className="text-sm text-muted-foreground mt-2">
        Use backend API endpoints to manage and debug user roles:
        <br />• GET /UserRole?UserID={'{id}'} - Get user roles
        <br />• GET /Role - Get all roles
      </p>
    </div>
  );
}

// Original implementation (COMMENTED OUT):
// export function UserRoleDebug() {
//   const { user, profile, loading } = useAuth();
//   
//   if (loading) {
//     return <div>Loading auth state...</div>;
//   }
//
//   return (
//     <Card className="max-w-md mx-auto mt-4">
//       <CardHeader>
//         <CardTitle>User Role Debugging</CardTitle>
//       </CardHeader>
//       <CardContent className="space-y-4">
//         <div className="grid grid-cols-2 gap-2 text-sm">
//           <div className="font-semibold">User ID:</div>
//           <div>{user?.id || 'Not logged in'}</div>
//           
//           <div className="font-semibold">Email:</div>
//           <div>{user?.email || 'N/A'}</div>
//           
//           <div className="font-semibold">Role:</div>
//           <div>{profile?.role || 'Not set'}</div>
//           
//           <div className="font-semibold">Full Name:</div>
//           <div>{profile?.name || 'Not set'}</div>
//           
//           <div className="font-semibold">Can Modify:</div>
//           <div>{profile?.role !== 'viewer' ? 'Yes' : 'No'}</div>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }
