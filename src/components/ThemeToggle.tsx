'use client';

import React, { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { mode, mounted, toggleMode } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  const isDark = mounted ? mode === 'dark' : false;
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => toggleMode(btnRef.current)}
      className="theme-toggle-btn keep-motion"
      aria-label={label}
      title={label}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={reducedMotion ? false : { rotate: -70, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reducedMotion ? undefined : { rotate: 70, scale: 0.65, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center justify-center"
            style={{ color: 'var(--color-accent)' }}
          >
            <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={reducedMotion ? false : { rotate: 70, scale: 0.65, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reducedMotion ? undefined : { rotate: -70, scale: 0.65, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center justify-center"
            style={{ color: 'var(--color-ink)' }}
          >
            <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
