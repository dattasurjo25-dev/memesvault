'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

interface HoldToDeleteButtonProps {
  onConfirmDelete: () => void;
  label?: string;
  holdMs?: number;
  compact?: boolean;
  ariaLabel?: string;
}

export function HoldToDeleteButton({
  onConfirmDelete,
  label = 'Hold to delete',
  holdMs = 900,
  compact = false,
  ariaLabel,
}: HoldToDeleteButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const completedRef = useRef(false);

  const cancelHold = useCallback(() => {
    setHolding(false);
    completedRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
  }, []);

  const startHold = useCallback(
    (e?: React.SyntheticEvent) => {
      e?.stopPropagation();
      if (completedRef.current) return;
      setHolding(true);
      startRef.current = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startRef.current;
        const pct = Math.min(1, elapsed / holdMs);
        setProgress(pct);
        if (pct >= 1) {
          completedRef.current = true;
          setHolding(false);
          rafRef.current = null;
          onConfirmDelete();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [holdMs, onConfirmDelete]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold(e);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          cancelHold();
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={ariaLabel || label}
      title="Press and hold to delete"
      className={`relative overflow-hidden inline-flex items-center justify-center gap-[5px] rounded-full cursor-pointer select-none font-medium ${
        compact ? 'h-[32px] px-[10px] text-[0.75rem]' : 'h-[36px] px-[14px] text-[0.8125rem]'
      }`}
      style={{
        backgroundColor: 'var(--color-surface)',
        border: `1px solid ${holding ? '#C93C3C' : 'var(--color-rule)'}`,
        color: progress > 0.55 ? '#FFFFFF' : '#C93C3C',
        transform: holding ? 'scale(0.96)' : 'scale(1)',
        transition: 'transform 160ms ease, border-color 160ms ease, color 120ms ease',
        touchAction: 'none',
      }}
    >
      {/* Animated fill sweep that runs forward while held and springs back if released early */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{
          width: `${progress * 100}%`,
          backgroundColor: '#C93C3C',
          transition: holding ? 'none' : 'width 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-[5px]">
        <Trash2 size={compact ? 12 : 13} strokeWidth={2} aria-hidden="true" />
        <span>{holding ? 'Keep holding…' : label}</span>
      </span>
    </button>
  );
}
