import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, TOKEN_STORAGE_KEY } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setRestaurant(null);
  }, []);

  const persistSession = useCallback((sessionData) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, sessionData.token);
    setToken(sessionData.token);
    setUser(sessionData.user);
    setRestaurant(sessionData.restaurant);
  }, []);

  const refreshProfile = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setLoading(false);
      return null;
    }

    try {
      const response = await api.get('/auth/me');
      const data = response.data.data;
      setUser(data.user);
      setRestaurant(data.restaurant);
      return data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('smartdine:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('smartdine:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const register = useCallback(
    async (payload) => {
      const response = await api.post('/auth/register', payload);
      const data = response.data.data;
      persistSession(data);
      return data;
    },
    [persistSession]
  );

  const login = useCallback(
    async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      const data = response.data.data;
      persistSession(data);
      return data;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      restaurant,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      register,
      login,
      logout,
      refreshProfile,
      setRestaurant,
    }),
    [user, restaurant, token, loading, register, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
