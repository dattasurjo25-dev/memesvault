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

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initial = user?.handle ? user.handle.charAt(0).toUpperCase() : 'S';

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

  const spring = { type: 'spring' as const, stiffness: 520, damping: 32, mass: 0.65 };

  return (
    <header
      className="sticky top-0 z-[var(--z-sticky-nav)]"
      style={{
        backgroundColor: 'color-mix(in oklab, var(--color-paper) 95%, transparent)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div className="container">
        <div className="relative flex items-center justify-between gap-[8px] sm:gap-[12px] py-[12px] sm:py-[14px]">
          {/* Left: logo + lowercase wordmark */}
          <Link
            href="/"
            className="inline-flex items-center gap-[8px] sm:gap-[10px] no-underline shrink-0"
            aria-label="memesvault home"
          >
            <svg width="30" height="30" viewBox="0 0 100 100" fill="none" aria-hidden="true" className="sm:w-[32px] sm:h-[32px]">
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
              className="hidden min-[420px]:inline text-[1.0625rem] sm:text-[1.125rem] font-bold tracking-[-0.03em]"
              style={{ color: 'var(--color-ink)' }}
            >
              memesvault
            </span>
          </Link>

          {/* Right cluster: Search + Upload + Theme + Avatar menu */}
          <div className="flex items-center justify-end gap-[6px] sm:gap-[10px] flex-1 min-w-0">
            {/* Search: click icon → spring unroll → type → Enter searches, Escape closes */}
            <SearchBar onSearch={(q) => router.push(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore')} />

            <Link href="/share" className="btn-primary min-h-[38px] sm:min-h-[40px] px-[12px] sm:px-[16px] shrink-0 text-[0.8125rem] sm:text-[0.875rem]">
              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="hidden sm:inline">Upload a meme</span>
              <span className="sm:hidden">Post</span>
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

// SearchBar: click icon → CSS spring unroll → type → Enter searches, Escape closes
function SearchBar({ onSearch }: { onSearch: (q: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();

  const spring = { type: 'spring' as const, stiffness: 520, damping: 32, mass: 0.65 };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) onSearch(q);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const handleIconClick = () => {
    if (!open) setOpen(true);
  };

  // Width transition via CSS, content via Framer Motion
  const pillStyle: React.CSSProperties = {
    width: open ? '360px' : '40px',
    maxWidth: open ? 'min(360px, 52vw)' : '40px',
    backgroundColor: open ? 'var(--color-paper-2)' : 'var(--color-surface)',
    border: '1px solid var(--color-rule)',
    boxShadow: open ? '0 10px 28px -16px rgba(20, 20, 16, 0.3)' : 'none',
    transition: reducedMotion
      ? 'none'
      : 'width 380ms cubic-bezier(0.22, 1, 0.36, 1), max-width 380ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease, box-shadow 200ms ease',
    flexShrink: 1,
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={
        open
          ? 'absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 flex items-center h-[42px] rounded-[9999px] overflow-hidden sm:relative sm:inset-auto sm:top-auto sm:translate-y-0 sm:h-[40px]'
          : 'relative flex items-center h-[38px] sm:h-[40px] rounded-[9999px] overflow-hidden shrink-0'
      }
      style={
        open
          ? {
              ...pillStyle,
              width: undefined,
              maxWidth: undefined,
            }
          : pillStyle
      }
    >
      <button
        type="button"
        onClick={handleIconClick}
        aria-label={open ? 'Submit search' : 'Open search'}
        className="w-[38px] h-[38px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer shrink-0"
        style={{ color: 'var(--color-ink)' }}
      >
        <Search size={16} strokeWidth={1.9} aria-hidden="true" />
      </button>

      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            initial={false}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ type: 'spring', stiffness: 480, damping: 30, mass: 0.6 }}
            className="flex-1 min-w-0 h-full flex items-center gap-[6px] pr-[6px] overflow-hidden"
          >
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search memes, tags, or creators"
              aria-label="Search memes, tags, or creators"
              autoFocus
              className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none text-[0.875rem] pr-[6px]"
              style={{ color: 'var(--color-ink)' }}
            />
            <motion.button
              type="button"
              onClick={() => {
                setQuery('');
                setOpen(false);
              }}
              aria-label="Close search"
              transition={spring}
              className="w-[30px] h-[30px] rounded-full inline-flex items-center justify-center border-0 bg-transparent cursor-pointer shrink-0"
              style={{ color: 'var(--color-muted)' }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}