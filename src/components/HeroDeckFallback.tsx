'use client';

import React from 'react';
import type { Meme } from '@/types/meme';

interface HeroDeckFallbackProps {
  memes: Meme[];
  onCardClick?: (meme: Meme) => void;
}

export function HeroDeckFallback({ memes, onCardClick }: HeroDeckFallbackProps) {
  const [front, back1, back2, back3] = memes;

  return (
    <div
      className="css-deck-stage select-none"
      aria-label="Featured meme cards in perspective"
    >
      <div className="css-deck-card css-deck-card-back-3" aria-hidden="true">
        {back3 && (
          <img
            src={back3.imageUrl}
            alt=""
            width={back3.width}
            height={back3.height}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="css-deck-card css-deck-card-back-2" aria-hidden="true">
        {back2 && (
          <img
            src={back2.imageUrl}
            alt=""
            width={back2.width}
            height={back2.height}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="css-deck-card css-deck-card-back-1" aria-hidden="true">
        {back1 && (
          <img
            src={back1.imageUrl}
            alt=""
            width={back1.width}
            height={back1.height}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      {front && (
        <button
          type="button"
          onClick={() => onCardClick?.(front)}
          className="css-deck-card css-deck-card-front cursor-pointer p-0"
          aria-label={`Open featured meme: ${front.title}`}
        >
          <img
            src={front.imageUrl}
            alt={front.altText}
            width={front.width}
            height={front.height}
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        </button>
      )}
    </div>
  );
}
