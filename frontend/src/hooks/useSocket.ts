import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  initializeSocket,
  disconnectSocket,
  listenForMatchAlerts,
  listenForNotifications,
  showMatchAlertToast,
  MatchAlertData,
} from '@/lib/socket';

/**
 * Custom hook to manage Socket.io connection and real-time events
 * Automatically connects/disconnects based on authentication state
 */
export const useSocket = () => {
  const { user, accessToken } = useAuthStore();

  useEffect(() => {
    // Initialize socket for all authenticated users (jobseekers, employers, admins)
    if (user && accessToken) {
      console.log('🔌 Initializing Socket.io for user:', user.email, 'Role:', user.role);
      
      const socket = initializeSocket(accessToken);

      // 🎯 Listen for NEW_MATCH_ALERT events (jobseekers only)
      if (user.role === 'jobseeker') {
        listenForMatchAlerts((data: MatchAlertData) => {
          console.log('🔥 Match alert received:', data);
          showMatchAlertToast(data);
        });
      }

      // Listen for general notifications (all users)
      listenForNotifications((notification) => {
        console.log('🔔 Notification received:', notification);
        // Notifications will be handled by NotificationBell component
      });

      // Cleanup on unmount or logout
      return () => {
        console.log('🔌 Disconnecting Socket.io');
        disconnectSocket();
      };
    }
  }, [user, accessToken]);
};

/**
 * Hook to request browser notification permission
 */
export const useNotificationPermission = () => {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        console.log('Notification permission:', permission);
      });
    }
  }, []);
};
