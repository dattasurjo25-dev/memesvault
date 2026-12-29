'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LayoutGroup } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { FILTER_CATEGORIES } from '@/data/seed-memes';
import type { MemeCategory, SortOption } from '@/types/meme';
import { useVault } from '@/context/VaultContext';
import { MemeCard } from '@/components/MemeCard';

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const urlSortParam = searchParams.get('sort');
  const urlSort: SortOption =
    urlSortParam === 'new' || urlSortParam === 'top-week' ? urlSortParam : 'trending';

  const { memes, openLightbox } = useVault();
  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState<MemeCategory | 'All'>('All');
  const [sort, setSort] = useState<SortOption>(urlSort);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setSort(urlSort);
  }, [urlSort]);

  const handleClearSearch = () => {
    setQuery('');
    router.replace('/explore');
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, '');
    const filtered = memes.filter((m) => {
      const matchesCat = category === 'All' || m.categories.includes(category);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.altText.toLowerCase().includes(q) ||
        m.authorHandle.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sort === 'new') {
      return [...filtered].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sort === 'top-week') {
      return [...filtered].sort((a, b) => b.likesCount - a.likesCount);
    }
    return [...filtered].sort((a, b) => {
      if (b.likesCount !== a.likesCount) return b.likesCount - a.likesCount;
      const bTrend = b.categories.includes('Trending') ? 1 : 0;
      const aTrend = a.categories.includes('Trending') ? 1 : 0;
      return bTrend - aTrend;
    });
  }, [memes, query, category, sort]);

  return (
    <div className="container pt-[32px] pb-[72px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-[16px]">
        <div>
          <h1 className="headline-display" style={{ fontSize: 'var(--text-section)' }}>
            {query.trim() ? `Results for “${query.trim()}”` : 'Explore the vault'}
          </h1>
          <p className="mt-[8px] text-[0.9375rem]" style={{ color: 'var(--color-muted)' }}>
            Search by title, tag, keyword, or username across all memes.
          </p>
        </div>
        <span className="num text-[0.875rem] shrink-0" style={{ color: 'var(--color-muted)' }}>
          {results.length} {results.length === 1 ? 'meme' : 'memes'}
        </span>
      </div>

      <div className="mt-[28px] flex flex-col md:flex-row md:items-center justify-between gap-[16px]">
        <div className="relative flex-1 max-w-[460px]">
          <Search
            size={16}
            strokeWidth={1.8}
            aria-hidden="true"
            className="absolute left-[16px] top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, tags, or username"
            aria-label="Search memes by title, tag, or creator"
            className="header-search-input pr-[40px]"
          />
          {query && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="absolute right-[6px] top-1/2 -translate-y-1/2 w-[32px] h-[32px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer"
              style={{ color: 'var(--color-muted)' }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        <div role="group" aria-label="Sort order" className="flex flex-wrap items-center gap-[8px]">
          {(
            [
              { id: 'trending', label: 'Trending' },
              { id: 'new', label: 'New' },
              { id: 'top-week', label: 'Top this week' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={sort === opt.id}
              onClick={() => setSort(opt.id)}
              className="filter-chip"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Filter by category" className="mt-[16px] flex flex-wrap gap-[8px]">
        <button
          type="button"
          aria-pressed={category === 'All'}
          onClick={() => setCategory('All')}
          className="filter-chip"
        >
          All memes
        </button>
        {FILTER_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
            className="filter-chip"
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-[28px]">
        {results.length === 0 ? (
          <div
            className="rounded-[18px] p-[40px] flex flex-col items-start gap-[10px]"
            style={{ backgroundColor: 'var(--color-paper-2)' }}
          >
            <p className="text-[1rem] font-medium" style={{ color: 'var(--color-ink)' }}>
              No memes match “{query.trim()}”.
            </p>
            <p className="text-[0.875rem]" style={{ color: 'var(--color-muted)' }}>
              Try searching a different keyword like “fries”, “cat”, “football”, or “meeting”.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClearSearch();
                setCategory('All');
              }}
              className="btn-primary mt-[6px]"
            >
              Show all memes
            </button>
          </div>
        ) : (
          <LayoutGroup>
            <div className="vault-masonry">
              {results.map((meme, idx) => (
                <MemeCard
                  key={meme.id}
                  meme={meme}
                  index={idx}
                  priority={idx < 3}
                  onOpen={(m) => openLightbox(m.id, results)}
                />
              ))}
            </div>
          </LayoutGroup>
        )}
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="container pt-[32px] pb-[72px]">
          <p className="text-[0.9375rem]" style={{ color: 'var(--color-muted)' }}>
            Loading vault…
          </p>
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
