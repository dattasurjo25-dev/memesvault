'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Eye,
  Flag,
  Heart,
  Share2,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useVault } from '@/context/VaultContext';
import type { ReportReason } from '@/types/meme';

const REPORT_REASONS: ReportReason[] = [
  'Copyright or ownership',
  'Unmarked NSFW or sensitive',
  'Harassment or hate',
  'Spam or misleading',
  'Other',
];

export default function MemeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    memes,
    likedIds,
    toggleLike,
    revealedNsfwIds,
    revealNsfw,
    deleteMeme,
    collections,
    toggleSaveToCollection,
    submitReport,
  } = useVault();

  const meme = memes.find((m) => m.id === id);
  const [copied, setCopied] = useState(false);
  const [showCollections, setShowCollections] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('Copyright or ownership');
  const [reportDetails, setReportDetails] = useState('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);

  if (!meme) {
    return (
      <div className="container pt-[var(--space-2xl)] pb-[var(--space-3xl)]">
        <h1>Meme not found.</h1>
        <p className="mt-[var(--space-sm)]" style={{ color: 'var(--color-muted)' }}>
          This entry may have been removed or moved out of the archive.
        </p>
        <Link href="/explore" className="btn-secondary mt-[var(--space-lg)]">
          Back to archive
        </Link>
      </div>
    );
  }

  const isLiked = likedIds.has(meme.id);
  const isNsfwHidden = meme.isNsfw && !revealedNsfwIds.has(meme.id);
  const isUserUpload = meme.id.startsWith('mv-upload-');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: meme.title,
          url: window.location.href,
        });
      } catch {
        // Dismissed
      }
    } else {
      handleCopy();
    }
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitReport(meme.id, reportReason, reportDetails);
    setReportFeedback(
      res.ok
        ? 'Report logged for review.'
        : res.error || 'Could not submit report.'
    );
    if (res.ok) setReportDetails('');
  };

  return (
    <div className="container pt-[var(--space-xl)] pb-[var(--space-3xl)]">
      <Link
        href="/"
        className="inline-flex items-center gap-[var(--space-xs)] text-[var(--text-sm)] mb-[var(--space-lg)] hover:text-[var(--color-mark)]"
        style={{ color: 'var(--color-muted)', textDecoration: 'none' }}
      >
        <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        Back to gallery
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-xl)] items-start">
        <div
          className="lg:col-span-7 p-[var(--space-xl)] flex items-center justify-center relative"
          style={{ backgroundColor: 'var(--color-paper-2)' }}
        >
          <img
            src={meme.imageUrl}
            alt={isNsfwHidden ? 'Blurred sensitive meme' : meme.altText}
            width={meme.width}
            height={meme.height}
            className="max-h-[75dvh] w-auto object-contain"
            style={{ filter: isNsfwHidden ? 'blur(26px)' : 'none' }}
          />
          {isNsfwHidden && (
            <button
              type="button"
              onClick={() => revealNsfw(meme.id)}
              className="btn-primary absolute"
            >
              <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
              Reveal sensitive meme
            </button>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-[var(--space-lg)]">
          <div className="flex flex-col gap-[var(--space-md)]">
            <div className="flex items-center gap-[var(--space-sm)]">
              <Link
                href={`/profile/${meme.authorHandle}`}
                className="text-[var(--text-sm)] font-medium hover:text-[var(--color-mark)]"
              >
                @{meme.authorHandle}
              </Link>
              {meme.isPlaceholder && (
                <span
                  className="text-[var(--text-xs)] px-[var(--space-xs)] py-[2px]"
                  style={{ backgroundColor: 'var(--color-paper-2)', color: 'var(--color-muted)' }}
                >
                  Seeded placeholder
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 'var(--text-section)' }}>{meme.title}</h1>

            <p className="text-[var(--text-md)]" style={{ color: 'var(--color-muted)' }}>
              {meme.altText}
            </p>

            <div className="flex flex-wrap gap-[var(--space-xs)]">
              {meme.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?q=${encodeURIComponent(tag)}`}
                  className="filter-chip text-[var(--text-xs)] min-h-[36px]"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-[var(--space-md)]">
            <div className="flex flex-wrap items-center gap-[var(--space-md)]">
              <button
                type="button"
                onClick={() => toggleLike(meme.id)}
                aria-pressed={isLiked}
                className="btn-primary min-h-[44px]"
                style={
                  isLiked
                    ? { backgroundColor: 'var(--color-mark)', color: 'var(--color-mark-ink)' }
                    : undefined
                }
              >
                <Heart
                  size={16}
                  strokeWidth={1.75}
                  fill={isLiked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span className="num">{meme.likesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCollections((v) => !v)}
                className="btn-secondary min-h-[44px]"
              >
                <Bookmark size={16} strokeWidth={1.75} aria-hidden="true" />
                Save
              </button>

              <button type="button" onClick={handleCopy} className="btn-secondary min-h-[44px]">
                {copied ? (
                  <>
                    <Check size={16} strokeWidth={1.75} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
                    Copy link
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share meme"
                className="theme-toggle-btn"
              >
                <Share2 size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {showCollections && (
              <div
                className="p-[var(--space-md)] flex flex-col gap-[var(--space-xs)]"
                style={{ backgroundColor: 'var(--color-paper-2)' }}
              >
                <div className="text-[var(--text-sm)] font-medium">Save to a collection</div>
                {collections.map((col) => {
                  const saved = col.memeIds.includes(meme.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => toggleSaveToCollection(col.id, meme.id)}
                      className="flex items-center justify-between w-full text-left py-[var(--space-xs)] cursor-pointer border-0 bg-transparent text-[var(--text-sm)]"
                    >
                      <span>
                        {col.name}{' '}
                        <span style={{ color: 'var(--color-muted)' }}>
                          ({col.isPublic ? 'Public' : 'Private'})
                        </span>
                      </span>
                      <span style={{ color: saved ? 'var(--color-mark)' : 'var(--color-muted)' }}>
                        {saved ? 'Saved' : 'Add'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {showReport && (
              <form
                onSubmit={handleReport}
                className="p-[var(--space-md)] flex flex-col gap-[var(--space-sm)]"
                style={{ backgroundColor: 'var(--color-paper-2)' }}
              >
                <label htmlFor="detail-report-reason" className="text-[var(--text-sm)] font-medium">
                  Report this meme
                </label>
                <select
                  id="detail-report-reason"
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
                  placeholder="Optional context for reviewers"
                  rows={2}
                  className="vault-input min-h-[72px]"
                />
                <button type="submit" className="btn-primary min-h-[44px] w-fit">
                  Submit report
                </button>
                {reportFeedback && (
                  <p className="text-[var(--text-xs)]" style={{ color: 'var(--color-mark)' }}>
                    {reportFeedback}
                  </p>
                )}
              </form>
            )}

            <div
              className="pt-[var(--space-md)] flex items-center justify-between text-[var(--text-sm)]"
              style={{ borderTop: '1px solid var(--color-rule)', color: 'var(--color-muted)' }}
            >
              <Link href="/copyright" className="hover:text-[var(--color-ink)]">
                Copyright &amp; takedown
              </Link>
              <div className="flex items-center gap-[14px]">
                {isUserUpload && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteMeme(meme.id);
                      router.push('/');
                    }}
                    className="inline-flex items-center gap-[5px] cursor-pointer border-0 bg-transparent p-0 text-[var(--text-sm)]"
                    style={{ color: 'var(--color-error)' }}
                  >
                    <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                    Delete
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowReport((v) => !v)}
                  className="inline-flex items-center gap-[6px] cursor-pointer border-0 bg-transparent p-0 text-[var(--text-sm)] hover:text-[var(--color-ink)]"
                  style={{ color: 'var(--color-muted)' }}
                >
                  <Flag size={14} strokeWidth={1.75} aria-hidden="true" />
                  Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
