import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { RefreshCw, Users, Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ActivityEvent {
  id: string;
  type: 'create' | 'update' | 'delete';
  table: string;
  user: string;
  timestamp: Date;
  description: string;
  metadata?: any;
}

interface OnlineUser {
  id: string;
  name: string;
  avatar?: string;
  lastSeen: Date;
  status: 'online' | 'away' | 'offline';
}

export function LiveActivityFeed() {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockActivities: ActivityEvent[] = [
      {
        id: '1',
        type: 'create',
        table: 'subcontracts',
        user: 'John Smith',
        timestamp: new Date(Date.now() - 1000 * 60 * 2),
        description: 'Created new subcontract for electrical work'
      },
      {
        id: '2',
        type: 'update',
        table: 'projects',
        user: 'Sarah Wilson',
        timestamp: new Date(Date.now() - 1000 * 60 * 15),
        description: 'Updated project status to "In Progress"'
      },
      {
        id: '3',
        type: 'create',
        table: 'subcontractors',
        user: 'Mike Chen',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        description: 'Added new subcontractor "Al-Nour Construction"'
      }
    ];

    const mockUsers: OnlineUser[] = [
      {
        id: '1',
        name: 'John Smith',
        status: 'online',
        lastSeen: new Date()
      },
      {
        id: '2',
        name: 'Sarah Wilson',
        status: 'away',
        lastSeen: new Date(Date.now() - 1000 * 60 * 5)
      },
      {
        id: '3',
        name: 'Mike Chen',
        status: 'online',
        lastSeen: new Date()
      }
    ];

    setActivities(mockActivities);
    setOnlineUsers(mockUsers);
  }, []);

  // Real-time updates would be handled by backend websockets or polling
  // For now, using mock data only

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'create':
        return '✨';
      case 'update':
        return '📝';
      case 'delete':
        return '🗑️';
      default:
        return '📋';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'create':
        return 'bg-green-100 text-green-800';
      case 'update':
        return 'bg-blue-100 text-blue-800';
      case 'delete':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const refreshFeed = () => {
    setIsLoading(true);
    // Simulate refresh
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Live Activity Feed */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              <CardTitle>Live Activity Feed</CardTitle>
              <Badge variant="outline" className="bg-green-50 text-green-700">
                Live
              </Badge>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshFeed}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="text-lg">{getActivityIcon(activity.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${getActivityColor(activity.type)}`}
                        >
                          {activity.type}
                        </Badge>
                        <span className="text-sm font-medium">{activity.table}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {activity.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{activity.user}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(activity.timestamp, { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Online Users */}
      <div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <CardTitle>Online Users</CardTitle>
            </div>
            <Badge variant="outline">
              {onlineUsers.filter(u => u.status === 'online').length} online
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {onlineUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="text-xs">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background ${getStatusColor(user.status)}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.status === 'online' 
                        ? 'Active now' 
                        : `Last seen ${formatDistanceToNow(user.lastSeen, { addSuffix: true })}`
                      }
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
