'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

import { Theme, isTheme, isDarkTheme } from '@/lib/theme';
export type { Theme } from '@/lib/theme';
const ThemeContext = createContext({ theme: 'light' as Theme, isDark: false, setTheme: (_theme: Theme) => {}, toggleTheme: () => {} });

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', isDarkTheme(theme));
  document.documentElement.style.colorScheme = isDarkTheme(theme) ? 'dark' : 'light';
}


export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, updateTheme] = useState<Theme>('light');
  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (isTheme(current)) updateTheme(current);
    const sync = (event: StorageEvent) => {
      if (event.key !== 'app-theme') return;
      const next = isTheme(event.newValue) ? event.newValue : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      updateTheme(next);
      applyTheme(next);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const setTheme = (next: Theme) => {
    if (!isTheme(next)) return;
    updateTheme(next);
    applyTheme(next);
    try { localStorage.setItem('app-theme', next); } catch { /* Appearance still works when storage is unavailable. */ }
  };
  return <ThemeContext.Provider value={{ theme, isDark: isDarkTheme(theme), setTheme, toggleTheme: () => setTheme(isDarkTheme(theme) ? 'light' : 'dark') }}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
