'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, Heart } from 'lucide-react';
import type { Meme } from '@/types/meme';
import { useVault } from '@/context/VaultContext';

interface MemeCardProps {
  meme: Meme;
  index: number;
  onOpen: (meme: Meme) => void;
  priority?: boolean;
}

export function MemeCard({ meme, onOpen, priority = false }: MemeCardProps) {
  const { likedIds, toggleLike, revealedNsfwIds, revealNsfw } = useVault();
  const isLiked = likedIds.has(meme.id);
  const isNsfwHidden = meme.isNsfw && !revealedNsfwIds.has(meme.id);

  return (
    <article className="vault-masonry-item">
      <button
        type="button"
        onClick={() => {
          if (isNsfwHidden) {
            revealNsfw(meme.id);
          } else {
            onOpen(meme);
          }
        }}
        className="relative w-full rounded-[16px] overflow-hidden block cursor-pointer p-0"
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
          className="w-full h-full object-cover"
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

      <div className="mt-[10px] flex items-center justify-between gap-[12px] px-[2px]">
        <Link
          href={`/profile/${meme.authorHandle}`}
          className="text-[0.8125rem] font-medium truncate hover:text-[var(--color-ink)]"
          style={{ color: 'var(--color-muted)', textDecoration: 'none' }}
        >
          {meme.authorHandle}
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(meme.id);
          }}
          aria-pressed={isLiked}
          aria-label={isLiked ? `Unlike ${meme.title}` : `Like ${meme.title}`}
          className="inline-flex items-center gap-[5px] min-h-[28px] px-[4px] cursor-pointer border-0 bg-transparent text-[0.8125rem] num"
          style={{ color: isLiked ? 'var(--color-accent)' : 'var(--color-muted)' }}
        >
          <Heart
            size={15}
            strokeWidth={1.6}
            fill={isLiked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
          <span>{meme.likesCount}</span>
        </button>
      </div>
    </article>
  );
}
