'use client';

import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface LiquidHeartButtonProps {
  liked: boolean;
  count: number;
  label: string;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const SPLASH_DROPS = [
  { x: -10, y: -11, r: 1.9, delay: 0.04 },
  { x: 0, y: -14, r: 2.1, delay: 0.02 },
  { x: 10, y: -10, r: 1.8, delay: 0.06 },
  { x: -13, y: -2, r: 1.5, delay: 0.08 },
  { x: 13, y: -1, r: 1.5, delay: 0.07 },
];

const HEART_PATH =
  'M12 20.6C11.5 20.6 4 15.7 4 9.6C4 6.7 6.2 4.5 8.9 4.5C10.5 4.5 11.4 5.3 12 6.3C12.6 5.3 13.5 4.5 15.1 4.5C17.8 4.5 20 6.7 20 9.6C20 15.7 12.5 20.6 12 20.6Z';

export function LiquidHeartButton({
  liked,
  count,
  label,
  onToggle,
  className = '',
}: LiquidHeartButtonProps) {
  const reducedMotion = useReducedMotion();
  const clipId = useId().replace(/:/g, '');
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!liked && !reducedMotion) {
      setBurstKey((k) => k + 1);
    }
    onToggle(e);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={label}
      className={`relative inline-flex items-center gap-[5px] min-h-[28px] px-[4px] cursor-pointer border-0 bg-transparent text-[0.8125rem] num select-none ${className}`}
      style={{ color: liked ? '#D64C5E' : 'var(--color-muted)' }}
    >
      <span className="relative inline-flex items-center justify-center w-[18px] h-[18px]">
        {/* Splash droplets on fill */}
        {burstKey > 0 && !reducedMotion && (
          <span key={burstKey} className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {SPLASH_DROPS.map((d, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 2, scale: 0, opacity: 0.95 }}
                animate={{ x: d.x, y: d.y, scale: [0, 1.15, 0], opacity: [0.95, 0.9, 0] }}
                transition={{ duration: 0.48, delay: d.delay, ease: [0.16, 1, 0.3, 1] }}
                className="absolute rounded-full"
                style={{
                  width: d.r * 2,
                  height: d.r * 2,
                  backgroundColor: '#E05A6D',
                }}
              />
            ))}
          </span>
        )}

        <motion.svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          className="overflow-visible"
          animate={
            liked && !reducedMotion
              ? { scale: [1, 1.24, 0.94, 1.04, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`lh-${clipId}`}>
              <path d={HEART_PATH} />
            </clipPath>
          </defs>

          {/* Liquid rising inside the clipped heart glass */}
          <g clipPath={`url(#lh-${clipId})`}>
            <motion.g
              initial={false}
              animate={{ y: liked ? 0 : 20 }}
              transition={{ duration: reducedMotion ? 0 : 0.46, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Soft liquid wave crest */}
              <motion.path
                d="M-6 4 Q0 1 6 4 T18 4 T30 4 L30 26 L-6 26 Z"
                fill="#E25B6E"
                animate={liked && !reducedMotion ? { x: [-4, 2, 0] } : { x: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              />
              {/* Highlight meniscus sheen */}
              <ellipse cx="9" cy="9" rx="2.5" ry="1.4" fill="#FFFFFF" opacity="0.28" />
            </motion.g>
          </g>

          {/* Outer glass rim stroke */}
          <path
            d={HEART_PATH}
            fill="none"
            stroke={liked ? '#C43E51' : 'currentColor'}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
      <span className="num">{count}</span>
    </button>
  );
}
