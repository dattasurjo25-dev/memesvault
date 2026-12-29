'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useVault } from '@/context/VaultContext';

export function Header() {
  const router = useRouter();
  const { user } = useVault();
  const [query, setQuery] = useState('');

  const initial = user?.handle ? user.handle.charAt(0).toUpperCase() : 'S';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <header
      className="sticky top-0 z-[var(--z-sticky-nav)]"
      style={{
        backgroundColor: 'color-mix(in oklab, var(--color-paper) 95%, transparent)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div className="container">
        <div className="flex items-center justify-between gap-[16px] py-[16px]">
          {/* Left: small green vault icon + lowercase wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-[10px] no-underline shrink-0"
            aria-label="memesvault home"
          >
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              {/* Soft squircle badge */}
              <rect x="4" y="4" width="92" height="92" rx="30" fill="var(--color-accent)" />
              {/* Cream four-petal clover mark */}
              <g fill="#FBFBF7">
                <circle cx="34" cy="34" r="18" />
                <circle cx="66" cy="34" r="18" />
                <circle cx="34" cy="66" r="18" />
                <circle cx="66" cy="66" r="18" />
                <rect x="34" y="34" width="32" height="32" />
              </g>
              {/* Dark center hub & sage dot */}
              <circle cx="50" cy="50" r="11" fill="#282A21" />
              <circle cx="50" cy="50" r="4.2" fill="var(--color-accent)" />
            </svg>
            <span
              className="text-[1.125rem] font-bold tracking-[-0.03em]"
              style={{ color: 'var(--color-ink)' }}
            >
              memesvault
            </span>
          </Link>

          {/* Center: pill search bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:block relative flex-1 max-w-[440px]"
            role="search"
          >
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
              placeholder="Search memes, tags, or creators"
              aria-label="Search memes, tags, or creators"
              className="header-search-input"
            />
          </form>

          {/* Right: green + Upload a meme pill, theme toggle, user initial */}
          <div className="flex items-center gap-[10px] shrink-0">
            <Link href="/share" className="btn-primary min-h-[40px] px-[18px]">
              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="hidden sm:inline">Upload a meme</span>
              <span className="sm:hidden">Upload</span>
            </Link>

            <ThemeToggle />

            <Link
              href={user ? `/profile/${user.handle}` : '/signin'}
              aria-label={user ? `Profile for ${user.handle}` : 'Sign in'}
              title={user ? `View profile (${user.handle})` : 'Sign in / Create account'}
              className="w-[40px] h-[40px] rounded-full inline-flex items-center justify-center no-underline text-[0.875rem] font-semibold shrink-0"
              style={{
                backgroundColor: 'var(--color-paper-3)',
                color: 'var(--color-ink)',
                border: '1px solid var(--color-rule)',
              }}
            >
              {initial}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
