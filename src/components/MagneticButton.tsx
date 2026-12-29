'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';

interface MagneticLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
}

export function MagneticLink({ href, className = 'btn-primary', children }: MagneticLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reducedMotion = useReducedMotion();

  const handleMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x: Math.max(-7, Math.min(7, dx)), y: Math.max(-5, Math.min(5, dy)) });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <Link
      ref={ref}
      href={href}
      className={className}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 320ms var(--ease-out), background-color var(--dur-short) var(--ease-out), border-color var(--dur-short) var(--ease-out)'
            : 'background-color var(--dur-short) var(--ease-out), border-color var(--dur-short) var(--ease-out)',
      }}
    >
      {children}
    </Link>
  );
}
