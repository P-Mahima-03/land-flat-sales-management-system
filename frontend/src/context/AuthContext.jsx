import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, notificationApi } from '../api/endpoints';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? token;
    if (!activeToken) return;
    try {
      const res = await notificationApi.getUnreadCount();
      if (res.success) {
        setUnreadCount(res.data);
      }
    } catch (err) {
      console.warn('Failed to fetch unread count:', err.message);
    }
  }, [token]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setUnreadCount(0);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  // Load user profile on startup if token exists
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const res = await authApi.getCurrentUser();
          if (res.success) {
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
            fetchUnreadCount(token);
          }
        } catch (err) {
          console.warn('Session expired or invalid token:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token, fetchUnreadCount, logout]);

  // Refresh unread notifications every 30 seconds
  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => fetchUnreadCount(token), 30000);
    return () => clearInterval(interval);
  }, [token, fetchUnreadCount]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.success && res.data) {
      const { token: jwtToken, ...userData } = res.data;
      localStorage.setItem('token', jwtToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(jwtToken);
      setUser(userData);
      fetchUnreadCount(jwtToken);
      return userData;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (formData) => {
    const res = await authApi.register(formData);
    if (res.success && res.data) {
      const { token: jwtToken, ...userData } = res.data;
      localStorage.setItem('token', jwtToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(jwtToken);
      setUser(userData);
      fetchUnreadCount(jwtToken);
      return userData;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const refreshUser = async () => {
    try {
      const res = await authApi.getCurrentUser();
      if (res.success) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isOwner = user?.role === 'ROLE_OWNER';
  const isCustomer = user?.role === 'ROLE_CUSTOMER';

  const getDashboardPath = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isOwner) return '/owner/dashboard';
    return '/customer/dashboard';
  };

  const value = {
    user,
    token,
    loading,
    unreadCount,
    setUnreadCount,
    fetchUnreadCount,
    login,
    register,
    logout,
    refreshUser,
    isAdmin,
    isOwner,
    isCustomer,
    getDashboardPath,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
