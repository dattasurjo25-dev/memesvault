'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface GlidingTabOption<T extends string> {
  id: T;
  label: string;
}

interface GlidingPillTabsProps<T extends string> {
  options: readonly GlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  role?: 'group' | 'tablist';
}

/**
 * True "gliding tap" / elastic worm pill indicator:
 * When moving right, the RIGHT edge shoots ahead while the LEFT edge catches up.
 * When moving left, the LEFT edge shoots ahead while the RIGHT edge catches up.
 */
export function GlidingPillTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  role = 'group',
}: GlidingPillTabsProps<T>) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [indicator, setIndicator] = useState<{
    left: number;
    right: number;
    direction: 1 | -1;
    ready: boolean;
  }>({ left: 0, right: 0, direction: 1, ready: false });

  const prevLeftRef = useRef<number | null>(null);

  const measure = useCallback(
    (animateDirection = true) => {
      const container = containerRef.current;
      const activeBtn = btnRefs.current[value];
      if (!container || !activeBtn) return;

      const cWidth = container.clientWidth;
      const left = activeBtn.offsetLeft;
      const right = Math.max(0, cWidth - (activeBtn.offsetLeft + activeBtn.offsetWidth));

      const prevLeft = prevLeftRef.current;
      const direction: 1 | -1 =
        animateDirection && prevLeft !== null ? (left >= prevLeft ? 1 : -1) : 1;
      prevLeftRef.current = left;

      setIndicator({ left, right, direction, ready: true });
    },
    [value]
  );

  useLayoutEffect(() => {
    measure(true);
  }, [measure]);

  useEffect(() => {
    const onResize = () => measure(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measure]);

  // Leading edge sprints ahead; trailing edge glides behind so the pill visibly stretches!
  const leadSpring = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 460, damping: 28, mass: 0.55 };
  const trailSpring = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 170, damping: 22, mass: 1.05 };

  const leftTransition = indicator.direction === 1 ? trailSpring : leadSpring;
  const rightTransition = indicator.direction === 1 ? leadSpring : trailSpring;

  return (
    <div className="overflow-x-auto no-scrollbar pb-[2px] max-w-full" style={{ WebkitOverflowScrolling: 'touch' }}>
      <div
        ref={containerRef}
        role={role}
        aria-label={ariaLabel}
        className="relative inline-flex items-center p-[4px] rounded-[9999px]"
        style={{
          backgroundColor: 'var(--color-paper-2)',
          border: '1px solid var(--color-rule)',
        }}
      >
        {/* Sliding elastic capsule — true gliding tap: leading edge sprints, trailing edge catches up */}
        {indicator.ready && (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              left: indicator.left,
              right: indicator.right,
            }}
            transition={{
              left: leftTransition,
              right: rightTransition,
            }}
            className="absolute top-[4px] bottom-[4px] rounded-[9999px] pointer-events-none"
            style={{
              backgroundColor: 'var(--color-accent)',
              boxShadow: '0 2px 10px rgba(28, 28, 24, 0.1), inset 0 1px 0 rgba(255,255,255,0.15)',
              willChange: 'left, right',
            }}
          />
        )}

        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              ref={(el) => {
                btnRefs.current[opt.id] = el;
              }}
              type="button"
              role={role === 'tablist' ? 'tab' : undefined}
              aria-selected={role === 'tablist' ? active : undefined}
              aria-pressed={role === 'group' ? active : undefined}
              onClick={() => onChange(opt.id)}
              className="relative z-10 px-[14px] sm:px-[20px] py-[8px] rounded-[9999px] border-0 bg-transparent cursor-pointer text-[0.8125rem] sm:text-[0.875rem] font-medium whitespace-nowrap select-none"
              style={{
                color: active ? 'var(--color-accent-ink)' : 'var(--color-ink-2)',
                transition: 'color 180ms var(--ease-out)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
