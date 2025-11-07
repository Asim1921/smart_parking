import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { notificationsAPI } from '../utils/api';
import { useSocket } from '../contexts/SocketContext';
import LoadingSpinner from './LoadingSpinner';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { onEvent, offEvent } = useSocket();
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data: notifications, isLoading } = useQuery(
    'notifications',
    () => notificationsAPI.getAll({ limit: 10 }).then(res => res.data),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  // Fetch unread count
  const { data: unreadCount } = useQuery(
    'unread-count',
    () => notificationsAPI.getUnreadCount().then(res => res.data.unreadCount),
    {
      refetchInterval: 10000, // Refetch every 10 seconds
    }
  );

  // Mark as read mutation
  const markAsReadMutation = useMutation(
    (id) => notificationsAPI.markAsRead(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('notifications');
        queryClient.invalidateQueries('unread-count');
      },
    }
  );

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation(
    () => notificationsAPI.markAllAsRead(),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('notifications');
        queryClient.invalidateQueries('unread-count');
      },
    }
  );

  // Delete notification mutation
  const deleteNotificationMutation = useMutation(
    (id) => notificationsAPI.delete(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('notifications');
        queryClient.invalidateQueries('unread-count');
      },
    }
  );

  // Listen for real-time notifications
  useEffect(() => {
    const handleNewNotification = () => {
      queryClient.invalidateQueries('notifications');
      queryClient.invalidateQueries('unread-count');
    };

    onEvent('notification-created', handleNewNotification);
    onEvent('booking-created', handleNewNotification);
    onEvent('booking-cancelled', handleNewNotification);
    onEvent('misuse-report-created', handleNewNotification);

    return () => {
      offEvent('notification-created', handleNewNotification);
      offEvent('booking-created', handleNewNotification);
      offEvent('booking-cancelled', handleNewNotification);
      offEvent('misuse-report-created', handleNewNotification);
    };
  }, [onEvent, offEvent, queryClient]);

  const handleMarkAsRead = (id) => {
    markAsReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleDelete = (id) => {
    deleteNotificationMutation.mutate(id);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'booking':
        return '📅';
      case 'cancellation':
        return '❌';
      case 'misuse':
        return '⚠️';
      case 'reminder':
        return '⏰';
      case 'alert':
        return '🚨';
      default:
        return '📢';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-custom-darkGray/50 transition-colors"
      >
        <Bell className="h-5 w-5 text-lightGray" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-custom-darkGray border border-custom-darkGray/50 rounded-lg shadow-lg z-50">
          <div className="p-4 border-b border-custom-darkGray/50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-lightGray">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-sm text-cyan hover:text-cyan/80 transition-colors"
                  disabled={markAllAsReadMutation.isLoading}
                >
                  {markAllAsReadMutation.isLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    'Mark all read'
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 flex justify-center">
                <LoadingSpinner />
              </div>
            ) : notifications?.notifications?.length > 0 ? (
              <div className="divide-y divide-custom-darkGray/50">
                {notifications.notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`p-4 hover:bg-custom-darkGray/30 transition-colors ${
                      !notification.isRead ? 'bg-cyan/5' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-lg">
                        {getNotificationIcon(notification.type)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-lightGray">
                          {notification.title}
                        </p>
                        <p className="text-sm text-lightGray/70 mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-lightGray/50 mt-2">
                          {formatTime(notification.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-col space-y-1">
                        {!notification.isRead && (
                          <button
                            onClick={() => handleMarkAsRead(notification._id)}
                            className="p-1 rounded hover:bg-custom-darkGray/50 transition-colors"
                            title="Mark as read"
                          >
                            <Check className="h-3 w-3 text-green-400" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(notification._id)}
                          className="p-1 rounded hover:bg-custom-darkGray/50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3 text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Bell className="h-12 w-12 text-lightGray/30 mx-auto mb-4" />
                <p className="text-lightGray/70">No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default NotificationBell;
