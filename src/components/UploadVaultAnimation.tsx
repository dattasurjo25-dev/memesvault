'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface UploadVaultAnimationProps {
  imageUrl: string;
  title: string;
  phase: 'uploading' | 'done';
}

const SPARKLES = [
  { x: -66, y: -42, size: 8, color: 'var(--color-accent)', delay: 0.04 },
  { x: -42, y: -64, size: 6, color: 'var(--color-ink)', delay: 0.08 },
  { x: -12, y: -74, size: 9, color: 'var(--color-accent)', delay: 0.02 },
  { x: 26, y: -68, size: 6, color: '#E8C589', delay: 0.07 },
  { x: 56, y: -52, size: 8, color: 'var(--color-accent)', delay: 0.05 },
  { x: 70, y: -24, size: 6, color: 'var(--color-ink)', delay: 0.09 },
  { x: -72, y: -12, size: 6, color: '#E8C589', delay: 0.1 },
  { x: 46, y: -14, size: 5, color: '#FBFBF7', delay: 0.06 },
];

/**
 * Fun "drop into the vault" upload animation:
 * The meme preview shrinks and arcs straight into the open sage vault,
 * the lid snaps shut with a happy bounce, and sage/cream sparkles pop out.
 */
export function UploadVaultAnimation({ imageUrl, title, phase }: UploadVaultAnimationProps) {
  const isDone = phase === 'done';

  return (
    <div className="relative w-full min-h-[240px] flex flex-col items-center justify-center gap-[14px] py-[12px] overflow-hidden select-none">
      {/* Stage */}
      <div className="relative w-[180px] h-[156px] flex items-end justify-center">
        {/* Sparkle burst when locked in */}
        {isDone &&
          SPARKLES.map((s, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ x: 0, y: -44, scale: 0, opacity: 0 }}
              animate={{
                x: s.x,
                y: s.y,
                scale: [0, 1.2, 0.7, 0],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 0.68, delay: s.delay, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-[42px] rounded-full pointer-events-none"
              style={{
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
              }}
            />
          ))}

        {/* Meme card flying & shrinking into the vault slot */}
        <motion.div
          initial={{ y: -96, scale: 1, rotate: -7, opacity: 1 }}
          animate={
            isDone
              ? { y: 12, scale: 0.18, rotate: 0, opacity: 0 }
              : { y: [-88, -62, 6], scale: [1, 0.88, 0.34], rotate: [-7, 5, 0], opacity: [1, 1, 0.25] }
          }
          transition={
            isDone
              ? { duration: 0.28, ease: 'easeIn' }
              : { duration: 1.05, repeat: Infinity, repeatDelay: 0.25, ease: [0.45, 0, 0.55, 1] }
          }
          className="absolute top-[12px] z-10 w-[86px] h-[86px] rounded-[12px] overflow-hidden"
          style={{
            border: '2px solid var(--color-surface)',
            boxShadow: '0 12px 28px -10px rgba(20, 20, 16, 0.35)',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={imageUrl}
            alt={title || 'Uploading meme'}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Mini sage vault box that bounces as the meme drops in */}
        <motion.div
          animate={
            isDone
              ? { scaleY: [1, 0.84, 1.1, 1], scaleX: [1, 1.12, 0.96, 1], y: [0, 4, -3, 0] }
              : { scaleY: [1, 0.95, 1.03, 1], y: [0, 2, 0] }
          }
          transition={
            isDone
              ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              : { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative z-20"
          style={{ transformOrigin: 'center bottom', willChange: 'transform' }}
        >
          <svg width="128" height="92" viewBox="0 0 128 92" fill="none" aria-hidden="true">
            {/* Soft ground shadow */}
            <ellipse cx="64" cy="84" rx="46" ry="7" fill="rgba(28, 28, 24, 0.14)" />
            {/* Vault body */}
            <rect
              x="16"
              y="26"
              width="96"
              height="56"
              rx="14"
              fill="#C9D59E"
              stroke="#4B5334"
              strokeWidth="2.4"
            />
            {/* Front recessed door */}
            <rect
              x="30"
              y="36"
              width="68"
              height="36"
              rx="8"
              fill="#EAEBD9"
              stroke="#4B5334"
              strokeWidth="1.8"
            />
            {/* Dark slot on top */}
            <rect x="42" y="21" width="44" height="8" rx="4" fill="#2A2C21" />
            {/* Center dial / checkmark badge */}
            <circle cx="64" cy="54" r="11" fill="#C4CE84" stroke="#4B5334" strokeWidth="2" />
            <circle cx="64" cy="54" r="3.2" fill="#2A2C21" />
          </svg>

          {/* Pop-in checkmark when locked */}
          {isDone && (
            <motion.span
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 20, delay: 0.08 }}
              className="absolute -top-[4px] right-[6px] w-[28px] h-[28px] rounded-full flex items-center justify-center"
              style={{
                backgroundColor: 'var(--color-dark-btn)',
                color: 'var(--color-dark-btn-ink)',
                boxShadow: '0 6px 14px -4px rgba(0, 0, 0, 0.25)',
              }}
            >
              <Check size={15} strokeWidth={2.8} aria-hidden="true" />
            </motion.span>
          )}
        </motion.div>
      </div>

      <motion.p
        key={phase}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="text-[1rem] font-semibold"
        style={{ color: 'var(--color-ink)' }}
      >
        {isDone ? 'Locked in the vault!' : 'Dropping into the vault…'}
      </motion.p>
    </div>
  );
}
