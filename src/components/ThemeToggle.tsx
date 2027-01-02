'use client';

import React, { useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

export function ThemeToggle() {
  const { mode, mounted, toggleMode } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);
  const knobRef = useRef<HTMLSpanElement>(null);

  const isDark = mounted ? mode === 'dark' : false;
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const handleClick = () => {
    const knob = knobRef.current;
    if (knob && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // GPU-only Web Animations API squash & stretch (zero extra React re-renders)
      knob.animate(
        [
          { transform: `translate3d(${isDark ? 26 : 0}px, 0, 0) scaleX(1) scaleY(1)` },
          {
            transform: `translate3d(${isDark ? 13 : 13}px, 0, 0) scaleX(1.42) scaleY(0.82)`,
            offset: 0.4,
          },
          { transform: `translate3d(${isDark ? 0 : 26}px, 0, 0) scaleX(0.94) scaleY(1.06)`, offset: 0.8 },
          { transform: `translate3d(${isDark ? 0 : 26}px, 0, 0) scaleX(1) scaleY(1)` },
        ],
        {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );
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
        transition: 'background-color 180ms ease, border-color 180ms ease',
      }}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <span
        ref={knobRef}
        className="w-[28px] h-[28px] rounded-full inline-flex items-center justify-center"
        style={{
          backgroundColor: 'var(--color-surface)',
          boxShadow: '0 2px 6px rgba(20, 20, 16, 0.16)',
          transform: `translate3d(${isDark ? 26 : 0}px, 0, 0)`,
          willChange: 'transform',
        }}
      >
        {isDark ? (
          <Moon size={14} strokeWidth={2} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
        ) : (
          <Sun size={14} strokeWidth={2} style={{ color: 'var(--color-ink)' }} aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
