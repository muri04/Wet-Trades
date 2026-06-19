import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface PushNotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  
}

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if notifications are supported
    if ('Notification' in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    } else {
      setIsSupported(false);
      console.warn('This browser does not support notifications');
    }
  }, []);

  const requestPermission = async (): Promise<NotificationPermission> => {
    if (!isSupported) {
      toast.error('Notifications not supported in this browser');
      return 'denied';
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        toast.success('Notifications enabled');
      } else if (result === 'denied') {
        toast.error('Notifications denied');
      }
      
      return result;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('Failed to request notification permission');
      return 'denied';
    }
  };

  const sendNotification = (options: PushNotificationOptions) => {
    if (!isSupported) {
      // Fallback to toast notification
      toast(options.title, {
        description: options.body,
      });
      return;
    }

    if (permission !== 'granted') {
      toast.error('Notifications not allowed. Please enable in settings.');
      return;
    }

    try {
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/favicon.ico',
        badge: options.badge || '/favicon.ico',
        tag: options.tag,
        requireInteraction: options.requireInteraction
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 5000);
      }

    } catch (error) {
      console.error('Error sending notification:', error);
      // Fallback to toast
      toast(options.title, {
        description: options.body,
      });
    }
  };

  const sendSystemNotification = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };

    const titles = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Information'
    };

    sendNotification({
      title: titles[type],
      body: message,
      tag: `system-${type}`,
      icon: `/icons/${type}.png`
    });
  };

  return {
    isSupported,
    permission,
    requestPermission,
    sendNotification,
    sendSystemNotification
  };
}