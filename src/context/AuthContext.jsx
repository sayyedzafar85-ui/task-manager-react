import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api';
import { session } from '../api/client';

const AuthContext = createContext(null);

function loadSession() {
  const stored = session.get();
  if (stored?.expires_at && new Date(stored.expires_at) <= new Date()) {
    session.clear();
    return null;
  }
  return stored;
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSession);

  const startSession = useCallback(({ token, expires_at, user }) => {
    const value = { token, expires_at, user };
    session.set(value);
    setAuth(value);
    return user;
  }, []);

  const login = useCallback(
    async (credentials) => startSession((await authApi.login(credentials)).data),
    [startSession],
  );

  const register = useCallback(async (payload) => startSession((await authApi.register(payload)).data), [startSession]);

  const updateUser = useCallback((user) => {
    const value = { ...session.get(), user };
    session.set(value);
    setAuth(value);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // the token may already be expired
    }
    session.clear();
    setAuth(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => setAuth(null);
    window.addEventListener('session:expired', handleExpired);
    return () => window.removeEventListener('session:expired', handleExpired);
  }, []);

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      isAdmin: auth?.user?.role === 'ADMIN',
      login,
      register,
      updateUser,
      logout,
    }),
    [auth, login, register, updateUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
