'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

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
    const root = document.documentElement;
    const next: ThemeMode = root.dataset.mode === 'dark' ? 'light' : 'dark';

    const apply = () => {
      root.dataset.mode = next;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
      flushSync(() => {
        setMode(next);
      });
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.innerWidth < 768;
    const docWithVt = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    // Disable per-element CSS transitions during the swap so the browser
    // never repaints every card/button/header simultaneously.
    root.dataset.themeSwitching = '1';

    const cleanup = () => {
      delete root.dataset.themeSwitching;
    };

    // Fast 60fps path: on reduced motion, mobile, or browsers without View Transitions,
    // use a single GPU-only instant swap with zero rasterization stall.
    if (reducedMotion || isSmallScreen || typeof docWithVt.startViewTransition !== 'function') {
      apply();
      requestAnimationFrame(() => requestAnimationFrame(cleanup));
      return;
    }

    const rect = triggerEl?.getBoundingClientRect();
    const x = Math.round(rect ? rect.left + rect.width / 2 : window.innerWidth - 48);
    const y = Math.round(rect ? rect.top + rect.height / 2 : 40);
    const maxRadius = Math.ceil(
      Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    );

    const transition = docWithVt.startViewTransition(apply);
    transition.ready
      .then(() => {
        // Pure compositor-driven opacity + tight clip animation for smooth 60fps
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 320,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore aborted transition
      });

    transition.finished.finally(cleanup);
  }, []);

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
