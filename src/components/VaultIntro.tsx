'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SESSION_KEY = 'memesvault-intro-seen-v1';

/**
 * Smooth 60fps startup intro animation that plays once per browser session.
 * Click/tap anywhere or press any key to skip immediately.
 */
export function VaultIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      if (sessionStorage.getItem(SESSION_KEY) === '1') return;
      sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(true);

      const dismiss = window.setTimeout(() => setVisible(false), 1450);
      const onKey = () => setVisible(false);
      window.addEventListener('keydown', onKey, { once: true });

      return () => {
        window.clearTimeout(dismiss);
        window.removeEventListener('keydown', onKey);
      };
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          aria-hidden="true"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-[20px] cursor-pointer select-none"
          style={{
            backgroundColor: 'var(--color-hero-bg)',
          }}
        >
          {/* Squircle logo pop with spring bounce */}
          <motion.div
            initial={{ scale: 0.45, rotate: -14, opacity: 0 }}
            animate={{ scale: [0.45, 1.08, 1], rotate: [-14, 4, 0], opacity: 1 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity' }}
          >
            <svg width="78" height="78" viewBox="0 0 100 100" fill="none">
              <rect x="4" y="4" width="92" height="92" rx="30" fill="var(--color-accent)" />
              <g fill="#FBFBF7">
                <circle cx="34" cy="34" r="18" />
                <circle cx="66" cy="34" r="18" />
                <circle cx="34" cy="66" r="18" />
                <circle cx="66" cy="66" r="18" />
                <rect x="34" y="34" width="32" height="32" />
              </g>
              <circle cx="50" cy="50" r="11" fill="#282A21" />
              <circle cx="50" cy="50" r="4.2" fill="var(--color-accent)" />
            </svg>
          </motion.div>

          {/* Wordmark slide up */}
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: 34, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.46, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-[1.95rem] font-bold tracking-[-0.04em]"
              style={{ color: 'var(--color-ink)', willChange: 'transform, opacity' }}
            >
              memesvault
            </motion.p>
          </div>

          {/* Crisp sage hairline progress sweep */}
          <div
            className="w-[140px] h-[3px] rounded-full overflow-hidden"
            style={{ backgroundColor: 'color-mix(in oklab, var(--color-ink) 12%, transparent)' }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.05, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full rounded-full"
              style={{
                backgroundColor: 'var(--color-accent)',
                transformOrigin: 'left center',
                willChange: 'transform',
              }}
            />
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.38 }}
            className="text-[0.8125rem] font-medium"
            style={{ color: 'var(--color-muted)' }}
          >
            Opening the vault…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
