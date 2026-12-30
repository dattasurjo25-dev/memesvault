'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { LayoutGroup, motion } from 'framer-motion';
import {
  Bookmark,
  Download,
  Eye,
  Globe,
  Heart,
  Lock,
  Plus,
  TrendingUp,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useVault } from '@/context/VaultContext';
import { downloadMemeImage } from '@/lib/download';
import { MemeCard } from '@/components/MemeCard';
import { HoldToDeleteButton } from '@/components/HoldToDeleteButton';

type ProfileTab = 'posts' | 'performance' | 'saved' | 'collections';

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const handle = decodeURIComponent(username).replace(/^@/, '').toLowerCase();
  const {
    memes,
    collections,
    likedIds,
    followedHandles,
    followerCounts,
    viewsByMeme,
    user,
    toggleFollow,
    deleteMeme,
    signOut,
    openLightbox,
  } = useVault();
  const [tab, setTab] = useState<ProfileTab>('posts');

  const isOwnProfile = Boolean(user && user.handle.toLowerCase() === handle);
  const isFollowing = followedHandles.has(handle);

  const postedMemes = useMemo(
    () => memes.filter((m) => m.authorHandle.toLowerCase() === handle),
    [memes, handle]
  );

  const userCollections = useMemo(
    () =>
      collections.filter(
        (c) => c.ownerHandle.toLowerCase() === handle && (c.isPublic || isOwnProfile)
      ),
    [collections, handle, isOwnProfile]
  );

  const savedMemes = useMemo(() => {
    const ids = new Set<string>(likedIds);
    for (const c of userCollections) {
      for (const id of c.memeIds) ids.add(id);
    }
    return memes.filter((m) => ids.has(m.id));
  }, [memes, likedIds, userCollections]);

  const performanceRows = useMemo(() => {
    const savesById = new Map<string, number>();
    for (const col of collections) {
      for (const memeId of col.memeIds) {
        savesById.set(memeId, (savesById.get(memeId) || 0) + 1);
      }
    }

    return postedMemes
      .map((m) => {
        const views = viewsByMeme[m.id] || 0;
        const likes = m.likesCount;
        const saves = savesById.get(m.id) || 0;
        const score = views + likes * 3 + saves * 2;
        return { meme: m, views, likes, saves, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [postedMemes, collections, viewsByMeme]);

  const totalLikes = useMemo(
    () => performanceRows.reduce((sum, r) => sum + r.likes, 0),
    [performanceRows]
  );
  const totalViews = useMemo(
    () => performanceRows.reduce((sum, r) => sum + r.views, 0),
    [performanceRows]
  );
  const totalSaves = useMemo(
    () => performanceRows.reduce((sum, r) => sum + r.saves, 0),
    [performanceRows]
  );
  const followersCount = followerCounts[handle] ?? (isFollowing ? 1 : 0);
  const followingCount = isOwnProfile ? followedHandles.size : 0;

  const initial = handle.charAt(0).toUpperCase() || 'U';
  const topPostId =
    performanceRows.length > 0 && performanceRows[0].score > 0
      ? performanceRows[0].meme.id
      : null;

  return (
    <div className="container pt-[32px] pb-[72px]">
      {/* Profile Header Card */}
      <section
        className="rounded-[22px] p-[24px] sm:p-[32px] flex flex-col md:flex-row md:items-center justify-between gap-[24px]"
        style={{ backgroundColor: 'var(--color-hero-bg)' }}
      >
        <div className="flex items-center gap-[20px]">
          <div
            className="w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-full inline-flex items-center justify-center shrink-0 text-[1.85rem] font-bold"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-ink)',
            }}
            aria-hidden="true"
          >
            {initial}
          </div>

          <div className="flex flex-col gap-[4px]">
            <h1 className="headline-display" style={{ fontSize: 'var(--text-section)' }}>
              {handle}
            </h1>
            <p className="text-[0.9375rem]" style={{ color: 'var(--color-muted)' }}>
              {handle === 'owner'
                ? 'Official MemesVault curator.'
                : isOwnProfile
                  ? user?.bio || 'Member of MemesVault.'
                  : 'Vault member.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-[10px]">
          {isOwnProfile ? (
            <>
              <Link href="/share" className="btn-primary min-h-[42px] px-[20px]">
                <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                Upload a meme
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="btn-secondary min-h-[42px]"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => toggleFollow(handle)}
              aria-pressed={isFollowing}
              className={isFollowing ? 'btn-secondary min-h-[42px]' : 'btn-dark min-h-[42px]'}
            >
              {isFollowing ? (
                <>
                  <UserCheck size={16} strokeWidth={2} aria-hidden="true" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus size={16} strokeWidth={2} aria-hidden="true" />
                  Follow
                </>
              )}
            </button>
          )}
        </div>
      </section>

      {/* Clean Stats Strip */}
      <section
        aria-label="Profile statistics"
        className="mt-[20px] grid grid-cols-2 sm:grid-cols-4 gap-[12px]"
      >
        {[
          { label: 'Followers', value: followersCount },
          { label: 'Posts', value: postedMemes.length },
          { label: 'Total likes', value: totalLikes },
          {
            label: isOwnProfile ? 'Following' : 'Total views',
            value: isOwnProfile ? followingCount : totalViews,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[16px] px-[20px] py-[16px] flex flex-col gap-[2px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-rule)',
            }}
          >
            <span
              className="num text-[1.5rem] font-bold tracking-[-0.02em]"
              style={{ color: 'var(--color-ink)' }}
            >
              {stat.value}
            </span>
            <span className="text-[0.8125rem]" style={{ color: 'var(--color-muted)' }}>
              {stat.label}
            </span>
          </div>
        ))}
      </section>

      {/* Gliding tap pill tabs */}
      <div
        role="tablist"
        aria-label="Profile sections"
        className="mt-[28px] inline-flex flex-wrap gap-[4px] p-[4px] rounded-full"
        style={{
          backgroundColor: 'var(--color-paper-2)',
          border: '1px solid var(--color-rule)',
        }}
      >
        {(
          [
            { id: 'posts', label: `Posts (${postedMemes.length})` },
            { id: 'performance', label: 'Performance' },
            { id: 'saved', label: `Saved (${savedMemes.length})` },
            { id: 'collections', label: `Collections (${userCollections.length})` },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="relative px-[16px] py-[8px] rounded-full border-0 bg-transparent cursor-pointer text-[0.875rem] font-medium"
              style={{
                color: active ? 'var(--color-accent-ink)' : 'var(--color-muted)',
                transition: 'color 160ms ease',
              }}
            >
              {active && (
                <>
                  <motion.span
                    layoutId="profile-tab-lead"
                    transition={{ type: 'spring', stiffness: 520, damping: 32, mass: 0.5 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--color-accent)' }}
                  />
                  <motion.span
                    layoutId="profile-tab-trail"
                    transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.9 }}
                    className="absolute inset-0 rounded-full opacity-35"
                    style={{ backgroundColor: 'var(--color-accent)' }}
                  />
                </>
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-[24px]">
        {tab === 'posts' &&
          (postedMemes.length > 0 ? (
            <LayoutGroup>
              <div className="vault-masonry">
                {postedMemes.map((m, idx) => (
                  <MemeCard
                    key={m.id}
                    meme={m}
                    index={idx}
                    priority={idx < 3}
                    canDelete={isOwnProfile || m.id.startsWith('mv-upload-')}
                    onDelete={(id) => deleteMeme(id)}
                    onOpen={(item) => openLightbox(item.id, postedMemes)}
                  />
                ))}
              </div>
            </LayoutGroup>
          ) : (
            <div
              className="rounded-[18px] p-[40px] flex flex-col items-start gap-[10px]"
              style={{ backgroundColor: 'var(--color-paper-2)' }}
            >
              <p className="text-[1rem] font-medium" style={{ color: 'var(--color-ink)' }}>
                No posts yet.
              </p>
              <p className="text-[0.875rem]" style={{ color: 'var(--color-muted)' }}>
                {isOwnProfile
                  ? 'Upload your first meme to see it appear here with live stats.'
                  : `${handle} has not uploaded any memes yet.`}
              </p>
              {isOwnProfile && (
                <Link href="/share" className="btn-primary mt-[6px]">
                  <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                  Upload a meme
                </Link>
              )}
            </div>
          ))}

        {tab === 'performance' &&
          (performanceRows.length > 0 ? (
            <div className="flex flex-col gap-[16px]">
              <div
                className="rounded-[16px] px-[20px] py-[14px] flex flex-wrap items-center gap-[24px] text-[0.875rem]"
                style={{
                  backgroundColor: 'var(--color-paper-2)',
                  color: 'var(--color-ink-2)',
                }}
              >
                <span className="inline-flex items-center gap-[6px] num">
                  <Eye size={15} strokeWidth={1.8} aria-hidden="true" />
                  <strong>{totalViews}</strong> total views
                </span>
                <span className="inline-flex items-center gap-[6px] num">
                  <Heart size={15} strokeWidth={1.8} aria-hidden="true" />
                  <strong>{totalLikes}</strong> total likes
                </span>
                <span className="inline-flex items-center gap-[6px] num">
                  <Bookmark size={15} strokeWidth={1.8} aria-hidden="true" />
                  <strong>{totalSaves}</strong> saves
                </span>
              </div>

              <div
                className="rounded-[18px] overflow-hidden"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-rule)',
                }}
              >
                {performanceRows.map(({ meme, views, likes, saves }, idx) => {
                  const isTop = meme.id === topPostId;
                  const canDelete = isOwnProfile || meme.id.startsWith('mv-upload-');
                  return (
                    <div
                      key={meme.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-[14px] px-[18px] py-[14px]"
                      style={{
                        borderTop: idx === 0 ? 'none' : '1px solid var(--color-rule)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openLightbox(meme.id, postedMemes)}
                        className="flex items-center gap-[14px] min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <img
                          src={meme.imageUrl}
                          alt={meme.altText}
                          width={56}
                          height={56}
                          className="w-[56px] h-[56px] rounded-[10px] object-cover shrink-0"
                          style={{ border: '1px solid var(--color-rule)' }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-[8px] flex-wrap">
                            <p
                              className="text-[0.9375rem] font-semibold truncate max-w-[340px]"
                              style={{ color: 'var(--color-ink)' }}
                            >
                              {meme.title}
                            </p>
                            {isTop && (
                              <span
                                className="inline-flex items-center gap-[4px] px-[8px] py-[2px] rounded-full text-[0.6875rem] font-semibold"
                                style={{
                                  backgroundColor: 'var(--color-accent)',
                                  color: 'var(--color-accent-ink)',
                                }}
                              >
                                <TrendingUp size={11} strokeWidth={2.2} aria-hidden="true" />
                                Top post
                              </span>
                            )}
                          </div>
                          <p
                            className="text-[0.75rem] mt-[2px]"
                            style={{ color: 'var(--color-muted)' }}
                          >
                            {new Date(meme.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                            {meme.tags.length > 0 ? ` · ${meme.tags.slice(0, 2).join(', ')}` : ''}
                          </p>
                        </div>
                      </button>

                      <div className="flex flex-wrap items-center gap-[16px] shrink-0 pl-[70px] sm:pl-0">
                        <div className="flex flex-col items-end">
                          <span
                            className="num text-[0.9375rem] font-semibold"
                            style={{ color: 'var(--color-ink)' }}
                          >
                            {views}
                          </span>
                          <span className="text-[0.6875rem]" style={{ color: 'var(--color-muted)' }}>
                            views
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span
                            className="num text-[0.9375rem] font-semibold"
                            style={{ color: 'var(--color-ink)' }}
                          >
                            {likes}
                          </span>
                          <span className="text-[0.6875rem]" style={{ color: 'var(--color-muted)' }}>
                            likes
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span
                            className="num text-[0.9375rem] font-semibold"
                            style={{ color: 'var(--color-ink)' }}
                          >
                            {saves}
                          </span>
                          <span className="text-[0.6875rem]" style={{ color: 'var(--color-muted)' }}>
                            saves
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadMemeImage(meme)}
                          aria-label={`Download ${meme.title}`}
                          title="Download meme"
                          className="w-[32px] h-[32px] rounded-full inline-flex items-center justify-center bg-transparent cursor-pointer"
                          style={{
                            border: '1px solid var(--color-rule)',
                            color: 'var(--color-muted)',
                          }}
                        >
                          <Download size={14} strokeWidth={1.8} aria-hidden="true" />
                        </button>

                        {canDelete && (
                          <HoldToDeleteButton
                            compact
                            label="Hold to delete"
                            ariaLabel={`Hold to delete ${meme.title}`}
                            onConfirmDelete={() => deleteMeme(meme.id)}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              className="rounded-[18px] p-[40px]"
              style={{ backgroundColor: 'var(--color-paper-2)', color: 'var(--color-muted)' }}
            >
              No posts to measure yet. Upload a meme to start tracking views, likes, and saves.
            </div>
          ))}

        {tab === 'saved' &&
          (savedMemes.length > 0 ? (
            <LayoutGroup>
              <div className="vault-masonry">
                {savedMemes.map((m, idx) => (
                  <MemeCard
                    key={m.id}
                    meme={m}
                    index={idx}
                    onOpen={(item) => openLightbox(item.id, savedMemes)}
                  />
                ))}
              </div>
            </LayoutGroup>
          ) : (
            <div
              className="rounded-[18px] p-[40px]"
              style={{ backgroundColor: 'var(--color-paper-2)', color: 'var(--color-muted)' }}
            >
              No liked or saved memes yet.
            </div>
          ))}

        {tab === 'collections' &&
          (userCollections.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
              {userCollections.map((col) => (
                <div
                  key={col.id}
                  className="rounded-[18px] p-[22px] flex items-center justify-between gap-[16px]"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-rule)',
                  }}
                >
                  <div>
                    <h2
                      className="text-[1.0625rem] font-semibold"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {col.name}
                    </h2>
                    <p
                      className="text-[0.875rem] mt-[4px]"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      {col.description}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center gap-[5px] text-[0.75rem] shrink-0"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    {col.isPublic ? (
                      <>
                        <Globe size={13} aria-hidden="true" />
                        Public
                      </>
                    ) : (
                      <>
                        <Lock size={13} aria-hidden="true" />
                        Private
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div
              className="rounded-[18px] p-[40px]"
              style={{ backgroundColor: 'var(--color-paper-2)', color: 'var(--color-muted)' }}
            >
              No visible collections for {handle}.
            </div>
          ))}
      </div>
    </div>
  );
}
