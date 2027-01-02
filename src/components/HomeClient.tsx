'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { FILTER_CATEGORIES } from '@/data/seed-memes';
import type { MemeCategory } from '@/types/meme';
import { useVault } from '@/context/VaultContext';
import { InteractiveVault } from './InteractiveVault';
import { MemeCard } from './MemeCard';
import { GlidingPillTabs } from './GlidingPillTabs';

type FeedTab = 'For you' | 'Trending' | 'Latest' | 'Following';

const FEED_TABS: FeedTab[] = ['For you', 'Trending', 'Latest', 'Following'];

export function HomeClient() {
  const { memes, likedIds, openLightbox } = useVault();
  const [activeTab, setActiveTab] = useState<FeedTab>('For you');
  const [activeCategory, setActiveCategory] = useState<'All memes' | MemeCategory>('All memes');
  const [showAll, setShowAll] = useState(false);

  const filteredMemes = useMemo(() => {
    let list = memes.filter((m) => {
      if (activeCategory === 'All memes') return true;
      return m.categories.includes(activeCategory);
    });

    if (activeTab === 'Following') {
      list = list.filter((m) => likedIds.has(m.id));
    } else if (activeTab === 'Trending') {
      list = [...list].sort((a, b) => b.likesCount - a.likesCount);
    } else if (activeTab === 'Latest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [memes, likedIds, activeCategory, activeTab]);

  const visibleMemes = showAll ? filteredMemes : filteredMemes.slice(0, 9);

  return (
    <div className="container pt-[8px] sm:pt-[12px] pb-[56px] sm:pb-[72px]">
      {/* Rounded sand hero banner matching reference image */}
      <section
        aria-label="memesvault hero"
        className="relative overflow-hidden lg:overflow-visible rounded-[22px] sm:rounded-[var(--radius-hero)] px-[20px] py-[28px] sm:px-[28px] sm:py-[36px] md:px-[52px] md:py-[40px] grid grid-cols-1 lg:grid-cols-12 items-center gap-[20px] lg:gap-[16px]"
        style={{ backgroundColor: 'var(--color-hero-bg)' }}
      >
        <div className="lg:col-span-8 flex flex-col items-start justify-between gap-[16px] sm:gap-[20px]">
          <div className="flex flex-col items-start">
            <h1
              className="headline-display"
              style={{ fontSize: 'clamp(1.85rem, 6.8vw, 3.2rem)', maxWidth: 'none', textWrap: 'initial' }}
            >
              The internet’s best bits,
              <br />
              kept.
            </h1>

            <p
              className="mt-[10px] sm:mt-[14px] text-[0.9375rem] sm:text-[var(--text-lead)]"
              style={{ color: 'var(--color-ink-2)', maxWidth: '34ch' }}
            >
              A good laugh deserves a place in the vault.
            </p>

            <div className="mt-[20px] sm:mt-[26px] flex flex-wrap items-center gap-[16px] sm:gap-[22px]">
              <Link href="#vault-gallery" className="btn-dark">
                <span>Explore the vault</span>
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link href="/share" className="btn-link-underline">
                Share a meme
              </Link>
            </div>
          </div>

          <p
            className="mt-[12px] sm:mt-[32px] text-[0.8125rem]"
            style={{ color: 'var(--color-muted)' }}
          >
            A living archive of things that made us laugh.
          </p>
        </div>

        <div className="lg:col-span-4 flex items-end justify-center lg:justify-end -mx-[8px] sm:mx-0">
          <InteractiveVault
            memes={memes}
            onOpenMeme={(m) => openLightbox(m.id, memes)}
          />
        </div>
      </section>

      {/* Gallery section */}
      <section id="vault-gallery" aria-label="Meme gallery" className="mt-[40px] sm:mt-[68px]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-[12px] sm:gap-[16px] mb-[16px] sm:mb-[20px]">
          <h2 className="headline-display" style={{ fontSize: 'var(--text-section)' }}>
            Find your next favorite
          </h2>

          <div
            role="group"
            aria-label="Feed view"
            className="flex items-center gap-[18px] sm:gap-[20px] overflow-x-auto no-scrollbar pb-[4px]"
          >
            {FEED_TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTab(tab)}
                  className="relative py-[6px] border-0 bg-transparent cursor-pointer text-[0.9375rem]"
                  style={{
                    color: active ? 'var(--color-ink)' : 'var(--color-muted)',
                    fontWeight: active ? 600 : 500,
                    transition: 'color 180ms ease',
                  }}
                >
                  {tab}
                  {/* Gliding tap: front highlight leaves fast, trailing layer catches up */}
                  {active && (
                    <>
                      <motion.span
                        layoutId="feed-tab-lead"
                        transition={{ type: 'spring', stiffness: 560, damping: 32, mass: 0.45 }}
                        className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full"
                        style={{ backgroundColor: 'var(--color-ink)' }}
                      />
                      <motion.span
                        layoutId="feed-tab-trail"
                        transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }}
                        className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full opacity-45"
                        style={{ backgroundColor: 'var(--color-accent)' }}
                      />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-[20px] sm:mb-[28px]">
          <GlidingPillTabs
            ariaLabel="Filter memes by category"
            value={activeCategory}
            onChange={(val) => setActiveCategory(val)}
            options={(
              [
                'All memes',
                ...FILTER_CATEGORIES.filter((c) => c !== 'Trending' && c !== 'New'),
              ] as const
            ).map((cat) => ({ id: cat, label: cat }))}
          />
        </div>

        {visibleMemes.length === 0 ? (
          <div
            className="rounded-[18px] p-[40px] text-center"
            style={{ backgroundColor: 'var(--color-paper-2)', color: 'var(--color-muted)' }}
          >
            <p className="text-[0.9375rem]">
              {activeTab === 'Following'
                ? 'No liked memes yet. Tap the heart on a meme to collect it here.'
                : 'No memes in this category yet.'}
            </p>
          </div>
        ) : (
          <div className="vault-masonry">
            {visibleMemes.map((meme, idx) => (
              <MemeCard
                key={meme.id}
                meme={meme}
                index={idx}
                priority={idx < 3}
                onOpen={(m) => openLightbox(m.id, filteredMemes)}
              />
            ))}
          </div>
        )}

        {filteredMemes.length > 9 && (
          <div className="mt-[28px] flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="btn-secondary"
            >
              {showAll ? 'Show less' : `Show all ${filteredMemes.length} memes`}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
