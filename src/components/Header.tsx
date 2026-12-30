'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, LogIn, LogOut, Plus, Search, User, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useVault } from '@/context/VaultContext';

export function Header() {
  const router = useRouter();
  const { user, signOut } = useVault();
  const reducedMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const initial = user?.handle ? user.handle.charAt(0).toUpperCase() : 'S';

  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [menuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
    setSearchOpen(false);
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
        <div className="flex items-center justify-between gap-[12px] py-[14px]">
          {/* Left: logo + lowercase wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-[10px] no-underline shrink-0"
            aria-label="memesvault home"
          >
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="92" height="92" rx="30" fill="var(--color-accent)" />
              <g fill="#FBFBF7">
                <circle cx="34" cy="34" r="18" />
                <circle cx="66" cy="34" r="18" />
                <circle cx="34" cy="66" r="18" />
                <circle cx="66" cy="66" r="18" />
                <rect x="34" y="34" width="32" height="32" />
              </g>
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

          {/* Right cluster: Search-on-goal + Upload + Toggle squash + Avatar menu */}
          <div className="flex items-center justify-end gap-[10px] flex-1 min-w-0">
            {/* Search on goal: compact icon button that smoothly unrolls into the full pill search bar */}
            <motion.form
              onSubmit={handleSearch}
              role="search"
              initial={false}
              animate={{
                width: searchOpen ? 360 : 40,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }
              }
              className="relative flex items-center h-[40px] rounded-full overflow-hidden"
              style={{
                flex: '0 1 auto',
                maxWidth: '100%',
                backgroundColor: searchOpen ? 'var(--color-paper-2)' : 'transparent',
                border: '1px solid var(--color-rule)',
                transition: 'background-color 220ms ease',
              }}
            >
              <button
                type={searchOpen ? 'submit' : 'button'}
                onClick={() => {
                  if (!searchOpen) setSearchOpen(true);
                }}
                aria-label={searchOpen ? 'Submit search' : 'Open search'}
                className="w-[38px] h-[38px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer shrink-0"
                style={{ color: 'var(--color-ink)' }}
              >
                <Search size={16} strokeWidth={1.9} aria-hidden="true" />
              </button>

              <motion.input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchOpen(false);
                }}
                placeholder="Search memes, tags, or creators"
                aria-label="Search memes, tags, or creators"
                tabIndex={searchOpen ? 0 : -1}
                initial={false}
                animate={{
                  opacity: searchOpen ? 1 : 0,
                  x: searchOpen ? 0 : -8,
                }}
                transition={{ duration: reducedMotion ? 0 : 0.18, ease: 'easeOut' }}
                className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none text-[0.875rem] pr-[6px]"
                style={{
                  color: 'var(--color-ink)',
                  pointerEvents: searchOpen ? 'auto' : 'none',
                }}
              />

              <AnimatePresence>
                {searchOpen && (
                  <motion.button
                    type="button"
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                    aria-label="Close search"
                    className="w-[32px] h-[32px] mr-[4px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer shrink-0"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.form>

            <Link href="/share" className="btn-primary min-h-[40px] px-[16px] shrink-0">
              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="hidden sm:inline">Upload a meme</span>
              <span className="sm:hidden">Upload</span>
            </Link>

            <ThemeToggle />

            {/* Menu from the button: popover grows out of the exact avatar button corner */}
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={user ? `Open account menu for ${user.handle}` : 'Open account menu'}
                className="w-[40px] h-[40px] rounded-full inline-flex items-center justify-center cursor-pointer text-[0.875rem] font-semibold"
                style={{
                  backgroundColor: user ? 'var(--color-accent)' : 'var(--color-paper-3)',
                  color: user ? 'var(--color-accent-ink)' : 'var(--color-ink)',
                  border: '1px solid var(--color-rule)',
                }}
              >
                {initial}
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.45, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.55, y: -4 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.7 }}
                    style={{
                      transformOrigin: 'top right',
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-rule)',
                      boxShadow: '0 18px 40px -12px rgba(20, 20, 16, 0.24)',
                    }}
                    className="absolute right-0 mt-[10px] w-[220px] rounded-[16px] p-[6px] z-50 flex flex-col gap-[2px]"
                  >
                    {user ? (
                      <>
                        <div
                          className="px-[12px] py-[8px] mb-[2px]"
                          style={{ borderBottom: '1px solid var(--color-rule)' }}
                        >
                          <p className="text-[0.8125rem] font-semibold truncate" style={{ color: 'var(--color-ink)' }}>
                            {user.handle}
                          </p>
                          <p className="text-[0.75rem]" style={{ color: 'var(--color-muted)' }}>
                            Signed in
                          </p>
                        </div>
                        <Link
                          role="menuitem"
                          href={`/profile/${user.handle}`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] no-underline hover:bg-[var(--color-paper-2)]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <User size={15} strokeWidth={1.8} aria-hidden="true" />
                          Your profile
                        </Link>
                        <Link
                          role="menuitem"
                          href="/collections"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] no-underline hover:bg-[var(--color-paper-2)]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
                          Collections
                        </Link>
                        <button
                          role="menuitem"
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            signOut();
                          }}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] border-0 bg-transparent cursor-pointer text-left w-full hover:bg-[var(--color-paper-2)]"
                          style={{ color: '#C93C3C' }}
                        >
                          <LogOut size={15} strokeWidth={1.8} aria-hidden="true" />
                          Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          role="menuitem"
                          href="/signin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] no-underline hover:bg-[var(--color-paper-2)]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <LogIn size={15} strokeWidth={1.8} aria-hidden="true" />
                          Sign in / Create account
                        </Link>
                        <Link
                          role="menuitem"
                          href="/profile/owner"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] no-underline hover:bg-[var(--color-paper-2)]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <User size={15} strokeWidth={1.8} aria-hidden="true" />
                          Owner profile
                        </Link>
                        <Link
                          role="menuitem"
                          href="/collections"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-[10px] px-[12px] py-[9px] rounded-[10px] text-[0.875rem] no-underline hover:bg-[var(--color-paper-2)]"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
                          Collections
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
