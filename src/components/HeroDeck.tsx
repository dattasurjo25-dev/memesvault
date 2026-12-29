'use client';

import React from 'react';
import type { Meme } from '@/types/meme';
import { HeroDeckFallback } from './HeroDeckFallback';

interface HeroDeckProps {
  memes: Meme[];
  onCardClick?: (meme: Meme) => void;
}

export function HeroDeck({ memes, onCardClick }: HeroDeckProps) {
  return <HeroDeckFallback memes={memes} onCardClick={onCardClick} />;
}
