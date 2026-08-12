import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { accessToken, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Fetch initial notifications from DB when authenticated
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getNotifications();
      if (res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      setNotifications([]);
      return;
    }

    loadNotifications();

    // Socket.io connection setup
    const socketUrl = window.location.origin;
    const newSocket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      console.log('⚡ Socket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('⚡ Socket disconnected:', reason);
      setIsConnected(false);
    });

    newSocket.on('connect_error', (err) => {
      console.warn('⚡ Socket connection error:', err.message);
      setIsConnected(false);
    });

    // Listen for live backend notifications
    newSocket.on('notification', (newNotif) => {
      console.log('🔔 Real-time notification received:', newNotif);
      setNotifications((prev) => [newNotif, ...prev]);

      // Add floating toast
      const toastId = Date.now() + Math.random();
      const toastItem = {
        id: toastId,
        type: newNotif.type || 'info',
        message: newNotif.message,
        createdAt: newNotif.createdAt || new Date().toISOString(),
      };

      setToasts((prev) => [toastItem, ...prev]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.off('connect');
      newSocket.off('disconnect');
      newSocket.off('connect_error');
      newSocket.off('notification');
      newSocket.disconnect();
    };
  }, [isAuthenticated, accessToken, loadNotifications]);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAsRead = async (id) => {
    try {
      const res = await api.markNotificationRead(id);
      if (res.success && res.data) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err.message);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const value = {
    socket,
    isConnected,
    notifications,
    unreadCount,
    toasts,
    dismissToast,
    markAsRead,
    reloadNotifications: loadNotifications,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
