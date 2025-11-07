import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Test server connection first
      const testConnection = async () => {
        try {
          const response = await fetch(`${process.env.REACT_APP_SOCKET_URL || 'http://localhost:8080'}/api/socket-test`);
          if (response.ok) {
            console.log('✅ Server is accessible, initializing socket...');
            return true;
          }
        } catch (error) {
          console.error('❌ Server connection test failed:', error);
          return false;
        }
        return false;
      };

      const initializeSocket = async () => {
        const serverAccessible = await testConnection();
        if (!serverAccessible) {
          console.error('🚨 Server is not accessible, cannot connect socket');
          setConnected(false);
          return;
        }

        // Initialize socket connection
        const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:8080', {
          transports: ['polling', 'websocket'], // Try polling first, then websocket
          upgrade: true,
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: 10,
          reconnectionDelay: 2000,
          timeout: 20000,
          forceNew: true,
        });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('✅ Socket connected:', newSocket.id);
        setConnected(true);
        setConnectionStatus('connected');
        
        // Join dashboard room
        newSocket.emit('join-dashboard', user.id);
      });

      newSocket.on('disconnect', (reason) => {
        console.log('❌ Socket disconnected:', reason);
        setConnected(false);
        setConnectionStatus('disconnected');
      });

      newSocket.on('connect_error', (error) => {
        console.error('🚨 Socket connection error:', error);
        console.error('Error details:', {
          message: error.message,
          description: error.description,
          context: error.context,
          type: error.type
        });
        setConnected(false);
        setConnectionStatus('error');
      });

      newSocket.on('reconnect', (attemptNumber) => {
        console.log('Socket reconnected after', attemptNumber, 'attempts');
        setConnected(true);
        setConnectionStatus('connected');
      });

      newSocket.on('reconnect_error', (error) => {
        console.error('Socket reconnection error:', error);
        setConnected(false);
        setConnectionStatus('error');
      });

      // Real-time event handlers
      newSocket.on('slot-status-updated', (data) => {
        console.log('Slot status updated:', data);
        // This will be handled by components that need real-time updates
      });

      newSocket.on('slot-simulation-update', (data) => {
        console.log('Slot simulation update:', data);
        if (data.triggeredBy === 'system') {
          toast.success(`Simulation: ${data.updatedSlots.length} slots updated`, {
            duration: 2000,
          });
        }
      });

      newSocket.on('booking-created', (data) => {
        console.log('New booking created:', data);
        toast.success(`New booking for slot ${data.slotNumber}`, {
          duration: 3000,
        });
      });

      newSocket.on('booking-cancelled', (data) => {
        console.log('Booking cancelled:', data);
        toast.success(`Booking cancelled for slot ${data.slotNumber}`, {
          duration: 3000,
        });
      });

      newSocket.on('booking-completed', (data) => {
        console.log('Booking completed:', data);
        if (data.userId === user.id) {
          toast.success(`Your booking for slot ${data.slotNumber} has been completed`, {
            duration: 4000,
          });
        }
      });

      newSocket.on('misuse-report-created', (data) => {
        console.log('New misuse report:', data);
        if (user.role === 'admin') {
          toast.error(`New misuse report for slot ${data.slotNumber}`, {
            duration: 5000,
          });
        }
      });

      newSocket.on('misuse-report-updated', (data) => {
        console.log('Misuse report updated:', data);
        if (data.reporterId === user.id) {
          toast.success(`Your report for slot ${data.slotNumber} has been ${data.status}`, {
            duration: 4000,
          });
        }
      });

      newSocket.on('unauthorized-parking-detected', (data) => {
        console.log('Unauthorized parking detected:', data);
        if (user.role === 'admin') {
          toast.error(`Unauthorized parking at slot ${data.slotNumber}`, {
            duration: 6000,
          });
        }
      });

        setSocket(newSocket);

        // Cleanup on unmount
        return () => {
          newSocket.close();
          setSocket(null);
          setConnected(false);
        };
      };

      // Initialize socket
      initializeSocket();
    } else {
      // Disconnect socket if user is not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [isAuthenticated, user]);

  // Emit events
  const emitEvent = (event, data) => {
    if (socket && connected) {
      socket.emit(event, data);
    }
  };

  // Listen to events
  const onEvent = (event, callback) => {
    if (socket) {
      socket.on(event, callback);
    }
  };

  // Remove event listener
  const offEvent = (event, callback) => {
    if (socket) {
      socket.off(event, callback);
    }
  };

  // Add notification
  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Keep last 50
    setUnreadCount(prev => prev + 1);
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, isRead: true }))
    );
    setUnreadCount(0);
  };

  const value = {
    socket,
    connected,
    connectionStatus,
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    emitEvent,
    onEvent,
    offEvent,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
