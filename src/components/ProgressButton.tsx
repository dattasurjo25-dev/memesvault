'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ProgressButtonProps {
  busy: boolean;
  done?: boolean;
  disabled?: boolean;
  idleLabel: string;
  busyLabel?: string;
  doneLabel?: string;
  type?: 'button' | 'submit';
  onClick?: () => void;
  className?: string;
}

export function ProgressButton({
  busy,
  done = false,
  disabled = false,
  idleLabel,
  busyLabel = 'Uploading…',
  doneLabel = 'Posted!',
  type = 'submit',
  onClick,
  className = '',
}: ProgressButtonProps) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (busy) {
      setPct(12);
      const id = window.setInterval(() => {
        setPct((prev) => (prev < 88 ? prev + Math.max(2, (90 - prev) * 0.16) : prev));
      }, 110);
      return () => window.clearInterval(id);
    }
    if (done) {
      setPct(100);
      return;
    }
    setPct(0);
  }, [busy, done]);

  return (
    <motion.button
      type={type}
      disabled={disabled || busy}
      onClick={onClick}
      animate={{
        borderRadius: busy ? 999 : 999,
        scale: busy ? 0.99 : 1,
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`btn-primary relative overflow-hidden ${className}`}
      style={{
        backgroundColor: busy ? 'var(--color-paper-2)' : 'var(--color-accent)',
        color: busy ? 'var(--color-ink)' : 'var(--color-accent-ink)',
        border: busy ? '1px solid var(--color-rule)' : '1px solid transparent',
      }}
    >
      {/* Button-as-progress-bar fill */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{
          width: `${busy || done ? pct : 0}%`,
          backgroundColor: 'var(--color-accent)',
          opacity: busy ? 0.85 : 0,
          transition: busy
            ? 'width 140ms linear'
            : 'width 260ms ease, opacity 320ms ease',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-[6px]">
        {done && !busy && <Check size={16} strokeWidth={2.4} aria-hidden="true" />}
        <span>{busy ? busyLabel : done ? doneLabel : idleLabel}</span>
      </span>
    </motion.button>
  );
}
