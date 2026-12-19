import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/authApi';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import { User } from '../types';

const AUTH_KEY = 'pulse.auth';

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  /** True while the saved session is being restored on app launch. */
  initializing: boolean;
  login: (input: { email: string; password: string }) => Promise<void>;
  signup: (input: { username: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(true);
  const mounted = useRef(true);

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    if (mounted.current) {
      setUser(null);
      setToken(null);
    }
    await AsyncStorage.removeItem(AUTH_KEY).catch(() => {});
  }, []);

  const persistSession = useCallback(async (nextToken: string, nextUser: User) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify({ token: nextToken, user: nextUser })).catch(() => {});
  }, []);

  // Auto-login: restore token, then confirm it with GET /auth/me.
  useEffect(() => {
    mounted.current = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(AUTH_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { token?: string; user?: User };
          if (saved.token) {
            setAuthToken(saved.token);
            try {
              const { user: fresh } = await authApi.me();
              if (mounted.current) {
                setToken(saved.token);
                setUser(fresh);
              }
              await AsyncStorage.setItem(AUTH_KEY, JSON.stringify({ token: saved.token, user: fresh })).catch(() => {});
            } catch {
              // Token expired or server unreachable: clear the session.
              await clearSession();
            }
          }
        }
      } catch {
        await clearSession();
      } finally {
        if (mounted.current) {
          setInitializing(false);
        }
      }
    })();
    return () => {
      mounted.current = false;
    };
  }, [clearSession]);

  // Any 401 from the API ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const { token: nextToken, user: nextUser } = await authApi.login(input);
      await persistSession(nextToken, nextUser);
    },
    [persistSession],
  );

  const signup = useCallback(
    async (input: { username: string; email: string; password: string }) => {
      const { token: nextToken, user: nextUser } = await authApi.signup(input);
      await persistSession(nextToken, nextUser);
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    await clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, initializing, login, signup, logout }),
    [user, token, initializing, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
