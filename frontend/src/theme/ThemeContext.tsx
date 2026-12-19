import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors } from './colors';
import { Theme } from './index';

type ThemeMode = 'system' | 'light' | 'dark';

type ThemeContextValue = Theme & {
  mode: ThemeMode;
  /** Switch between explicit light/dark. */
  setDark: (value: boolean) => void;
};

const STORAGE_KEY = 'pulse.theme';
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  // Restore the saved mode on launch (dark mode is a persisted bonus).
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setMode(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setDark = useCallback((value: boolean) => {
    const next: ThemeMode = value ? 'dark' : 'light';
    setMode(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
    return {
      isDark,
      mode,
      colors: isDark ? darkColors : lightColors,
      setDark,
    };
  }, [mode, systemScheme, setDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Access the active theme. Throws when used outside ThemeProvider. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
