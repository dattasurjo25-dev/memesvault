'use client';

import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { mode, mounted, toggleMode } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const [stretching, setStretching] = useState(false);

  const isDark = mounted ? mode === 'dark' : false;
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const handleClick = () => {
    if (!reducedMotion) {
      setStretching(true);
      window.setTimeout(() => setStretching(false), 220);
    }
    toggleMode(btnRef.current);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      className="keep-motion relative w-[62px] h-[36px] rounded-full p-[3px] cursor-pointer inline-flex items-center shrink-0"
      style={{
        backgroundColor: isDark ? 'var(--color-paper-3)' : 'var(--color-paper-2)',
        border: '1px solid var(--color-rule)',
        transition: 'background-color 260ms ease, border-color 260ms ease',
      }}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      {/* Toggle squash knob: stretches horizontally while sliding and lands round again */}
      <motion.span
        layout={false}
        animate={{
          x: isDark ? 26 : 0,
          scaleX: stretching && !reducedMotion ? 1.48 : 1,
          scaleY: stretching && !reducedMotion ? 0.8 : 1,
        }}
        transition={{
          x: { type: 'spring', stiffness: 460, damping: 30, mass: 0.7 },
          scaleX: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
          scaleY: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        }}
        className="w-[28px] h-[28px] rounded-full inline-flex items-center justify-center"
        style={{
          backgroundColor: 'var(--color-surface)',
          boxShadow: '0 2px 6px rgba(20, 20, 16, 0.16)',
          transformOrigin: isDark ? 'right center' : 'left center',
        }}
      >
        {isDark ? (
          <Moon size={14} strokeWidth={2} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
        ) : (
          <Sun size={14} strokeWidth={2} style={{ color: 'var(--color-ink)' }} aria-hidden="true" />
        )}
      </motion.span>
    </button>
  );
}
