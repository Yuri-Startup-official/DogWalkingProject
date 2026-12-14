import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import apiClient from '../client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await apiClient.get('/Users/me');
        setUser(res.data);
        localStorage.setItem('authUser', JSON.stringify(res.data)); // Дублируем для быстрого отображения
      } catch (err) {
        setUser(null);
        localStorage.removeItem('authUser');
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = useCallback((userData) => {
    localStorage.setItem('authUser', JSON.stringify(userData)); // Сохраняем юзера для UI
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/Users/logout'); 
    } catch (err) {
      console.error('Ошибка при выходе', err);
    } finally {
      localStorage.removeItem('authUser');
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}