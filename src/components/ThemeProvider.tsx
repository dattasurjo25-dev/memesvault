'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  mounted: boolean;
  toggleMode: (triggerEl?: HTMLElement | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = 'memesvault-mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current = document.documentElement.dataset.mode;
    if (current === 'dark' || current === 'light') {
      setMode(current);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial: ThemeMode = prefersDark ? 'dark' : 'light';
      document.documentElement.dataset.mode = initial;
      setMode(initial);
    }
    setMounted(true);
  }, []);

  const toggleMode = useCallback((triggerEl?: HTMLElement | null) => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.mode = next;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
      setMode(next);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const docWithVt = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!reducedMotion && typeof docWithVt.startViewTransition === 'function') {
      const rect = triggerEl?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
      const y = rect ? rect.top + rect.height / 2 : 40;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      document.documentElement.style.setProperty('--vt-x', `${Math.round(x)}px`);
      document.documentElement.style.setProperty('--vt-y', `${Math.round(y)}px`);
      document.documentElement.style.setProperty('--vt-r', `${Math.ceil(maxRadius)}px`);
      docWithVt.startViewTransition(apply);
    } else {
      apply();
    }
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, mounted, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
