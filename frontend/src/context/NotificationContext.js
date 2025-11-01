import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      // Join user-specific room
      newSocket.emit('join_room', { room: `user_${user._id}` });

      // Listen for status updates
      newSocket.on('status_update', (data) => {
        toast.success(`Issue "${data.title}" status updated to ${data.status}`);
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'status_update',
          data,
          timestamp: new Date()
        }]);
      });

      // Listen for new issues (admin only)
      if (user.role === 'admin') {
        newSocket.emit('join_room', { room: 'admin' });
        newSocket.on('new_issue', (data) => {
          toast.info(`New issue reported: ${data.title}`);
          setNotifications(prev => [...prev, {
            id: Date.now(),
            type: 'new_issue',
            data,
            timestamp: new Date()
          }]);
        });
      }

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user]);

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    notifications,
    clearNotifications
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};