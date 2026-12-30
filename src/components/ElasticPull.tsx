'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

const MAX_STRETCH = 72;

export function ElasticPull({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const pullY = useMotionValue(0);
  const springY = useSpring(pullY, { stiffness: 280, damping: 24, mass: 0.7 });
  const resetTimer = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const scheduleReset = (delay = 140) => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        pullY.set(0);
      }, delay);
    };

    const rubber = (val: number) =>
      Math.sign(val) * Math.min(MAX_STRETCH, Math.pow(Math.abs(val), 0.72) * 3.1);

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      const atTop = window.scrollY <= 1 && e.deltaY < 0;
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 &&
        e.deltaY > 0;

      if (atTop) {
        pullY.set(rubber(Math.min(180, pullY.get() * 1.4 - e.deltaY * 0.45)));
        scheduleReset(150);
      } else if (atBottom) {
        pullY.set(rubber(Math.max(-180, pullY.get() * 1.4 - e.deltaY * 0.45)));
        scheduleReset(150);
      } else if (pullY.get() !== 0) {
        pullY.set(0);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartY.current;
      const delta = currentY - touchStartY.current;
      const atTop = window.scrollY <= 1 && delta > 0;
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 &&
        delta < 0;

      if (atTop || atBottom) {
        pullY.set(rubber(delta * 0.85));
      }
    };

    const onTouchEnd = () => {
      touchStartY.current = null;
      pullY.set(0);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [pullY, reducedMotion]);

  if (reducedMotion) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <motion.main
      className="flex-1"
      style={{ y: springY, willChange: 'transform' }}
    >
      {children}
    </motion.main>
  );
}
