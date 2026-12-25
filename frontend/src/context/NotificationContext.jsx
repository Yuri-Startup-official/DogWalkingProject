import { createContext, useContext, useState, useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from './ToastContext';

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const connectionRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const { data } = await apiClient.get('/Notifications', { params: { take: 30 } });
      setNotifications(data.items || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Не удалось загрузить уведомления', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5199/notificationHub', { withCredentials: true })
      .withAutomaticReconnect()
      .build();

    connectionRef.current = connection;

    connection.on('ReceiveNotification', (n) => {
      setNotifications(prev => [n, ...prev].slice(0, 50));
      setUnreadCount(c => c + 1);
      showToast(`${n.title}: ${n.message}`, 'success');
    });

    connection.start().catch(err => console.error('NotificationHub connect error', err));

    return () => {
      connection.stop().catch(() => {});
    };
  }, [user]);

  const markRead = async (id) => {
    try {
      await apiClient.post(`/Notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await apiClient.post('/Notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, loading, markRead, markAllRead, refresh: fetchNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}