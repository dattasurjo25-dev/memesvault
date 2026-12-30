'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Check, Download, Eye } from 'lucide-react';
import type { Meme } from '@/types/meme';
import { useVault } from '@/context/VaultContext';
import { downloadMemeImage } from '@/lib/download';
import { LiquidHeartButton } from './LiquidHeartButton';
import { HoldToDeleteButton } from './HoldToDeleteButton';

interface MemeCardProps {
  meme: Meme;
  index: number;
  onOpen: (meme: Meme) => void;
  priority?: boolean;
  canDelete?: boolean;
  onDelete?: (memeId: string) => void;
}

export function MemeCard({
  meme,
  onOpen,
  priority = false,
  canDelete = false,
  onDelete,
}: MemeCardProps) {
  const { likedIds, toggleLike, revealedNsfwIds, revealNsfw } = useVault();
  const reducedMotion = useReducedMotion();
  const isLiked = likedIds.has(meme.id);
  const isNsfwHidden = meme.isNsfw && !revealedNsfwIds.has(meme.id);

  const [downloaded, setDownloaded] = useState(false);

  // Drag tilt: the faster you drag/pull the card, the more it swings
  const dragX = useMotionValue(0);
  const rawTilt = useMotionValue(0);
  const tilt = useSpring(rawTilt, { stiffness: 280, damping: 20, mass: 0.65 });
  const xSpring = useSpring(dragX, { stiffness: 320, damping: 26, mass: 0.6 });
  const lastRef = useRef<{ x: number; t: number } | null>(null);
  const pointerDownRef = useRef(false);
  const movedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.button !== 0) return;
    pointerDownRef.current = true;
    movedRef.current = false;
    lastRef.current = { x: e.clientX, t: performance.now() };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!pointerDownRef.current || reducedMotion || !lastRef.current) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastRef.current.t);
    const dx = e.clientX - lastRef.current.x;
    const velocity = dx / dt; // px/ms

    if (Math.abs(dx) > 4) movedRef.current = true;
    dragX.set(Math.max(-24, Math.min(24, dragX.get() + dx * 0.35)));
    rawTilt.set(Math.max(-14, Math.min(14, velocity * 14)));
    lastRef.current = { x: e.clientX, t: now };
  };

  const handlePointerUp = () => {
    pointerDownRef.current = false;
    lastRef.current = null;
    dragX.set(0);
    rawTilt.set(0);
  };

  const handleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    await downloadMemeImage(meme);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 1600);
  };

  return (
    <motion.article
      className="vault-masonry-item"
      style={reducedMotion ? undefined : { x: xSpring, rotate: tilt, transformOrigin: 'center top' }}
    >
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={() => {
          if (movedRef.current) {
            movedRef.current = false;
            return;
          }
          if (isNsfwHidden) {
            revealNsfw(meme.id);
          } else {
            onOpen(meme);
          }
        }}
        className="relative w-full rounded-[16px] overflow-hidden block cursor-pointer p-0 select-none"
        aria-label={isNsfwHidden ? `Reveal sensitive meme: ${meme.title}` : `Open meme: ${meme.title}`}
        style={{
          aspectRatio: `${meme.width} / ${meme.height}`,
          backgroundColor: 'var(--color-placeholder)',
          border: '1px solid var(--color-rule)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <img
          src={meme.imageUrl}
          alt={isNsfwHidden ? 'Blurred sensitive meme' : meme.altText}
          width={meme.width}
          height={meme.height}
          loading={priority ? 'eager' : 'lazy'}
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
          style={{
            filter: isNsfwHidden ? 'blur(24px) saturate(0.8)' : 'none',
            transform: isNsfwHidden ? 'scale(1.06)' : 'none',
            transition: 'filter 240ms var(--ease-out)',
          }}
        />
        {isNsfwHidden && (
          <span
            className="absolute inset-0 flex items-center justify-center p-[12px]"
            style={{ backgroundColor: 'color-mix(in oklab, var(--color-paper) 45%, transparent)' }}
          >
            <span
              className="inline-flex items-center gap-[6px] px-[14px] py-[8px] rounded-full text-[0.8125rem] font-medium"
              style={{
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-ink)',
                border: '1px solid var(--color-rule)',
              }}
            >
              <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
              Sensitive · Reveal
            </span>
          </span>
        )}
      </button>

      <div className="mt-[10px] flex items-center justify-between gap-[8px] px-[2px]">
        <Link
          href={`/profile/${meme.authorHandle}`}
          className="text-[0.8125rem] font-medium truncate hover:text-[var(--color-ink)]"
          style={{ color: 'var(--color-muted)', textDecoration: 'none' }}
        >
          {meme.authorHandle}
        </Link>

        <div className="flex items-center gap-[6px] shrink-0">
          {canDelete && onDelete && (
            <HoldToDeleteButton
              compact
              label="Hold"
              ariaLabel={`Hold to delete ${meme.title}`}
              onConfirmDelete={() => onDelete(meme.id)}
            />
          )}

          <button
            type="button"
            onClick={handleDownload}
            aria-label={downloaded ? `Downloaded ${meme.title}` : `Download ${meme.title}`}
            title={downloaded ? 'Downloaded!' : 'Download meme'}
            className="w-[28px] h-[28px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer"
            style={{ color: downloaded ? '#3D6B35' : 'var(--color-muted)' }}
          >
            {downloaded ? (
              <Check size={14} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Download size={14} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          <LiquidHeartButton
            liked={isLiked}
            count={meme.likesCount}
            label={isLiked ? `Unlike ${meme.title}` : `Like ${meme.title}`}
            onToggle={() => toggleLike(meme.id)}
          />
        </div>
      </div>
    </motion.article>
  );
}
