// import React from 'react';
// import { useAuth } from '@/shared/hooks/useAuth';
// import { Button } from '@/shared/components/ui/button';
// import { Card } from '@/shared/components/ui/card';

// export function ActivityLog() {
//   const { profile } = useAuth();

//   // COMMENTED: Frontend role check disabled - backend must enforce access
//   // Only show to admins
//   // if (profile?.role !== 'admin') {
//   //   return (
//   //     <div className="container mx-auto px-4 py-8">
//   //       <Card className="p-6 text-center">
//   //         <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
//   //         <p>You don't have permission to view the activity log.</p>
//   //       </Card>
//   //     </div>
//   //   );
//   // }

//   return (
//     <div className="container mx-auto px-4 py-8">
//       <Card className="p-6">
//         <h1 className="text-2xl font-bold mb-4">Activity Log</h1>
//         <p className="text-muted-foreground mb-6">
//           Activity logging will be available once the backend API is connected.
//         </p>
//         <Button disabled>
//           View Activity Logs
//         </Button>
//       </Card>
//     </div>
//   );
// }