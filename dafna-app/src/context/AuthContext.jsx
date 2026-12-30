import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  setAuthTokens,
} from '../api/client';
import { authApi } from '../api/endpoints';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => Boolean(getAccessToken()));

  const refreshProfile = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await authApi.me();
      setUser(me);
      setAuthTokens({ user: me });
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const onAuthChanged = (e) => {
      setUser(e.detail?.user ?? null);
    };
    window.addEventListener('dafna:auth-changed', onAuthChanged);
    return () => window.removeEventListener('dafna:auth-changed', onAuthChanged);
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    setAuthTokens(data);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    setAuthTokens(data);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (getAccessToken()) {
        await authApi.logout(getRefreshToken());
      }
    } catch {
      // ignore network error during logout
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    setAuthTokens({ user: updatedUser });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isStaff: user?.role === 'admin' || user?.role === 'manager',
        login,
        register,
        logout,
        refreshProfile,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
