'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Flag,
  Share2,
  X,
} from 'lucide-react';
import { useVault } from '@/context/VaultContext';
import { downloadMemeImage } from '@/lib/download';
import { LiquidHeartButton } from './LiquidHeartButton';
import { HoldToDeleteButton } from './HoldToDeleteButton';
import type { ReportReason } from '@/types/meme';

const REPORT_REASONS: ReportReason[] = [
  'Copyright or ownership',
  'Unmarked NSFW or sensitive',
  'Harassment or hate',
  'Spam or misleading',
  'Other',
];

export function MemeLightbox() {
  const {
    memes,
    lightboxMemeId,
    lightboxList,
    closeLightbox,
    navigateLightbox,
    likedIds,
    toggleLike,
    revealedNsfwIds,
    revealNsfw,
    deleteMeme,
    collections,
    toggleSaveToCollection,
    submitReport,
    user,
  } = useVault();

  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [showCollections, setShowCollections] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('Copyright or ownership');
  const [reportDetails, setReportDetails] = useState('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const swipeStartX = useRef<number | null>(null);

  const activeMeme = memes.find((m) => m.id === lightboxMemeId) || null;
  const isLiked = activeMeme ? likedIds.has(activeMeme.id) : false;
  const isNsfwHidden = activeMeme ? activeMeme.isNsfw && !revealedNsfwIds.has(activeMeme.id) : false;
  const canDelete = Boolean(
    activeMeme &&
      (activeMeme.id.startsWith('mv-upload-') ||
        (user && activeMeme.authorHandle.toLowerCase() === user.handle.toLowerCase()))
  );

  useEffect(() => {
    setCopied(false);
    setDownloaded(false);
    setShowCollections(false);
    setShowReport(false);
    setReportFeedback(null);
  }, [lightboxMemeId]);

  useEffect(() => {
    if (!activeMeme) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateLightbox(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMeme, closeLightbox, navigateLightbox]);

  const handleCopyLink = async () => {
    if (!activeMeme) return;
    const url = `${window.location.origin}/meme/${activeMeme.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    if (!activeMeme) return;
    const url = `${window.location.origin}/meme/${activeMeme.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: activeMeme.title,
          url,
        });
      } catch {
        // Dismissed
      }
    } else {
      handleCopyLink();
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMeme) return;
    const res = submitReport(activeMeme.id, reportReason, reportDetails);
    setReportFeedback(res.ok ? 'Report logged for review.' : res.error || 'Could not record report.');
    if (res.ok) setReportDetails('');
  };

  return (
    <AnimatePresence>
      {activeMeme && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={activeMeme.title}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-[10px] sm:p-[16px] md:p-[32px]"
          style={{
            backgroundColor: 'color-mix(in oklab, var(--color-paper) 84%, rgba(0,0,0,0.45))',
            backdropFilter: 'blur(14px)',
          }}
          onClick={closeLightbox}
        >
          {lightboxList.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox(-1);
              }}
              aria-label="Previous meme"
              className="theme-toggle-btn hidden lg:inline-flex mr-[16px] shrink-0"
            >
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[960px] max-h-[92dvh] sm:max-h-[88dvh] overflow-y-auto rounded-[18px] sm:rounded-[20px] grid grid-cols-1 md:grid-cols-12"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-rule)',
              boxShadow: 'var(--shadow-lightbox)',
            }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close meme detail"
              className="theme-toggle-btn absolute top-[16px] right-[16px] z-10"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>

            <div
              onTouchStart={(e) => {
                swipeStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (swipeStartX.current === null || lightboxList.length <= 1) return;
                const dx = (e.changedTouches[0]?.clientX ?? swipeStartX.current) - swipeStartX.current;
                swipeStartX.current = null;
                if (Math.abs(dx) > 48) {
                  navigateLightbox(dx < 0 ? 1 : -1);
                }
              }}
              className="md:col-span-7 relative flex items-center justify-center p-[14px] sm:p-[24px]"
              style={{ backgroundColor: 'var(--color-placeholder)' }}
            >
              <img
                src={activeMeme.imageUrl}
                alt={isNsfwHidden ? 'Blurred sensitive meme' : activeMeme.altText}
                width={activeMeme.width}
                height={activeMeme.height}
                className="max-h-[55dvh] md:max-h-[70dvh] w-auto object-contain rounded-[12px]"
                style={{ filter: isNsfwHidden ? 'blur(26px)' : 'none' }}
              />
              {lightboxList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    aria-label="Previous meme"
                    className="theme-toggle-btn lg:hidden absolute left-[10px] top-1/2 -translate-y-1/2 w-[36px] h-[36px] opacity-90"
                  >
                    <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    aria-label="Next meme"
                    className="theme-toggle-btn lg:hidden absolute right-[10px] top-1/2 -translate-y-1/2 w-[36px] h-[36px] opacity-90"
                  >
                    <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                </>
              )}
              {isNsfwHidden && (
                <button
                  type="button"
                  onClick={() => revealNsfw(activeMeme.id)}
                  className="btn-primary absolute"
                >
                  <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
                  Reveal sensitive meme
                </button>
              )}
            </div>

            <div className="md:col-span-5 p-[20px] sm:p-[32px] flex flex-col justify-between gap-[18px] sm:gap-[24px]">
              <div className="flex flex-col gap-[10px] sm:gap-[14px] pr-[36px]">
                <Link
                  href={`/profile/${activeMeme.authorHandle}`}
                  onClick={closeLightbox}
                  className="text-[0.875rem] font-medium hover:underline"
                  style={{ color: 'var(--color-accent)' }}
                >
                  [{activeMeme.authorHandle}]
                </Link>

                <h2 className="headline-display text-[1.45rem] sm:text-[2rem]" style={{ lineHeight: 1.08 }}>
                  {activeMeme.title}
                </h2>

                <div className="flex flex-wrap gap-[8px]">
                  {activeMeme.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/explore?q=${encodeURIComponent(tag)}`}
                      onClick={closeLightbox}
                      className="filter-chip min-h-[34px] text-[0.8125rem] px-[14px]"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-[14px]">
                <div className="flex flex-wrap items-center gap-[10px]">
                  <div className="btn-secondary min-h-[40px] px-[12px] inline-flex items-center">
                    <LiquidHeartButton
                      liked={isLiked}
                      count={activeMeme.likesCount}
                      label={isLiked ? `Unlike ${activeMeme.title}` : `Like ${activeMeme.title}`}
                      onToggle={() => toggleLike(activeMeme.id)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await downloadMemeImage(activeMeme);
                      setDownloaded(true);
                      window.setTimeout(() => setDownloaded(false), 1800);
                    }}
                    className="btn-secondary"
                  >
                    {downloaded ? <Check size={15} /> : <Download size={15} strokeWidth={1.75} />}
                    {downloaded ? 'Saved!' : 'Download'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCollections((v) => !v)}
                    className="btn-secondary"
                  >
                    <Bookmark size={15} strokeWidth={1.75} aria-hidden="true" />
                    Save
                  </button>

                  <button type="button" onClick={handleCopyLink} className="btn-secondary">
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share meme"
                    className="theme-toggle-btn"
                  >
                    <Share2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                {showCollections && (
                  <div
                    className="p-[14px] rounded-[14px] flex flex-col gap-[6px]"
                    style={{ backgroundColor: 'var(--color-paper)', border: '1px solid var(--color-rule)' }}
                  >
                    {collections.map((col) => {
                      const saved = col.memeIds.includes(activeMeme.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => toggleSaveToCollection(col.id, activeMeme.id)}
                          className="flex items-center justify-between text-left py-[6px] border-0 bg-transparent cursor-pointer text-[0.875rem]"
                        >
                          <span>{col.name}</span>
                          <span style={{ color: saved ? 'var(--color-accent)' : 'var(--color-muted)' }}>
                            {saved ? 'Saved' : 'Add'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {showReport && (
                  <form
                    onSubmit={handleReportSubmit}
                    className="p-[14px] rounded-[14px] flex flex-col gap-[10px]"
                    style={{ backgroundColor: 'var(--color-paper)', border: '1px solid var(--color-rule)' }}
                  >
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value as ReportReason)}
                      className="vault-input"
                    >
                      {REPORT_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Optional details"
                      rows={2}
                      className="vault-input py-[10px] min-h-[68px]"
                    />
                    <button type="submit" className="btn-primary min-h-[40px] w-fit">
                      Submit report
                    </button>
                    {reportFeedback && (
                      <p className="text-[0.8125rem]" style={{ color: 'var(--color-accent)' }}>
                        {reportFeedback}
                      </p>
                    )}
                  </form>
                )}

                <div
                  className="pt-[12px] flex items-center justify-between gap-[12px] text-[0.8125rem]"
                  style={{ borderTop: '1px solid var(--color-rule)', color: 'var(--color-muted)' }}
                >
                  <Link href={`/meme/${activeMeme.id}`} onClick={closeLightbox}>
                    Open page
                  </Link>
                  <div className="flex items-center gap-[14px]">
                    {canDelete && (
                      <HoldToDeleteButton
                        compact
                        label="Hold to delete"
                        ariaLabel={`Hold to delete ${activeMeme.title}`}
                        onConfirmDelete={() => deleteMeme(activeMeme.id)}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setShowReport((v) => !v)}
                      className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 cursor-pointer text-[0.8125rem]"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      <Flag size={13} aria-hidden="true" />
                      Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {lightboxList.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigateLightbox(1);
              }}
              aria-label="Next meme"
              className="theme-toggle-btn hidden lg:inline-flex ml-[16px] shrink-0"
            >
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
