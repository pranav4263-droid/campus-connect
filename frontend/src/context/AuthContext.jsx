import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('campus_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('campus_access_token'));
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Sync session details
  const saveSession = (userData, token) => {
    setUser(userData);
    setAccessToken(token);
    localStorage.setItem('campus_user', JSON.stringify(userData));
    localStorage.setItem('campus_access_token', token);
  };

  const clearSession = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('campus_user');
    localStorage.removeItem('campus_access_token');
  }, []);

  // Fetch logged in profile on mount
  const refreshUserProfile = useCallback(async () => {
    const token = localStorage.getItem('campus_access_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      if (res.success && res.data) {
        setUser(res.data);
        localStorage.setItem('campus_user', JSON.stringify(res.data));
      }
    } catch (err) {
      console.warn('Initial session check failed:', err.message);
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUserProfile();

    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [refreshUserProfile, clearSession]);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const res = await api.login(email, password);
      if (res.success && res.data) {
        const { user: userSummary, accessToken: token } = res.data;
        saveSession(userSummary, token);
        // Fetch full profile info
        try {
          const profileRes = await api.getMe();
          if (profileRes.success && profileRes.data) {
            setUser(profileRes.data);
            localStorage.setItem('campus_user', JSON.stringify(profileRes.data));
          }
        } catch {
          // fallback to userSummary if getMe fails
        }
        return res.data;
      }
    } catch (err) {
      setAuthError(err.message || 'Login failed');
      throw err;
    }
  };

  const register = async (name, email, password, role = 'student') => {
    setAuthError(null);
    const normalizedRole = typeof role === 'string' ? role.toLowerCase().trim() : role?.name || 'student';
    try {
      const res = await api.register(name, email, password, normalizedRole);
      if (res.success && res.data) {
        const { user: userSummary, accessToken: token } = res.data;
        saveSession(userSummary, token);
        try {
          const profileRes = await api.getMe();
          if (profileRes.success && profileRes.data) {
            setUser(profileRes.data);
            localStorage.setItem('campus_user', JSON.stringify(profileRes.data));
          }
        } catch {
          // fallback
        }
        return res.data;
      }
    } catch (err) {
      setAuthError(err.message || 'Registration failed');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      clearSession();
    }
  };

  const normalizeRole = (role) => {
    if (!role) return '';
    if (typeof role === 'string') return role;
    return role.name || '';
  };

  const roleName = normalizeRole(user?.role);

  const value = {
    user,
    accessToken,
    loading,
    authError,
    setAuthError,
    login,
    register,
    logout,
    refreshUserProfile,
    isAuthenticated: Boolean(user && accessToken),
    roleName,
    isAdmin: roleName === 'admin',
    isManager: roleName === 'manager',
    isFaculty: roleName === 'faculty',
    isAdminOrManager: roleName === 'admin' || roleName === 'manager',
    canSendNotifications: roleName && roleName !== 'student',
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
