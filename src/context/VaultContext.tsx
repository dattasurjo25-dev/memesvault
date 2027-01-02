'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_COLLECTIONS, SEED_MEMES } from '@/data/seed-memes';
import type { Meme, MemeCategory, MemeCollection, MemeReport, ReportReason, VaultUser } from '@/types/meme';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface VaultContextValue {
  memes: Meme[];
  collections: MemeCollection[];
  likedIds: Set<string>;
  revealedNsfwIds: Set<string>;
  followedHandles: Set<string>;
  followerCounts: Record<string, number>;
  viewsByMeme: Record<string, number>;
  user: VaultUser | null;
  lightboxMemeId: string | null;
  lightboxList: Meme[];
  reports: MemeReport[];
  supabaseReady: boolean;
  rateLimitRemaining: number;
  toggleLike: (id: string) => void;
  toggleFollow: (handle: string) => void;
  revealNsfw: (id: string) => void;
  openLightbox: (id: string, list?: Meme[]) => void;
  closeLightbox: () => void;
  navigateLightbox: (direction: 1 | -1) => void;
  addMeme: (input: {
    title: string;
    altText: string;
    imageUrl: string;
    width: number;
    height: number;
    tags: string[];
    isNsfw: boolean;
  }) => Promise<{ ok: boolean; meme?: Meme; error?: string }>;
  deleteMeme: (memeId: string) => Promise<void>;
  toggleSaveToCollection: (collectionId: string, memeId: string) => void;
  createCollection: (name: string, description: string, isPublic: boolean) => MemeCollection;
  deleteCollection: (collectionId: string) => void;
  toggleCollectionPrivacy: (collectionId: string) => void;
  submitReport: (memeId: string, reason: ReportReason, details: string) => { ok: boolean; error?: string };
  signInWithUsername: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUpWithUsername: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  checkUsernameAvailable: (username: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

const STORAGE_MEMES = 'memesvault-user-memes-v1';
const STORAGE_LIKES = 'memesvault-likes-v1';
const STORAGE_COLLECTIONS = 'memesvault-collections-v1';
const STORAGE_USER = 'memesvault-user-v1';
const STORAGE_ACCOUNTS = 'memesvault-accounts-v1';
const STORAGE_FOLLOWING = 'memesvault-following-v1';
const STORAGE_VIEWS = 'memesvault-views-v1';
const STORAGE_RATE = 'memesvault-rate-v1';
const STORAGE_REPORTS = 'memesvault-reports-v1';

const RESERVED_USERNAMES = new Set(['owner', 'admin', 'memesvault', 'moderator', 'system']);
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_ACTIONS = 5;

interface StoredAccount {
  username: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

function internalEmailFor(username: string): string {
  return `${normalizeUsername(username)}@users.memesvault.local`;
}

function validateUsername(raw: string): string | null {
  const clean = raw.trim();
  if (clean.length < 3 || clean.length > 20) {
    return 'Username must be between 3 and 20 characters.';
  }
  if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
    return 'Use only letters, numbers, and underscores.';
  }
  return null;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function loadAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS);
    return raw ? (JSON.parse(raw) as Record<string, StoredAccount>) : {};
  } catch {
    return {};
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mime = header?.match(/:(.*?);/)?.[1] || 'image/jpeg';
  const binary = atob(b64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

interface DbMemeRow {
  id: string;
  user_id: string | null;
  author_handle: string;
  author_name: string | null;
  title: string;
  alt_text: string;
  image_url: string;
  width: number;
  height: number;
  tags: string[] | null;
  categories: string[] | null;
  likes_count: number;
  views_count: number;
  is_nsfw: boolean;
  is_vault_pick: boolean;
  created_at: string;
}

function mapDbMeme(row: DbMemeRow): Meme {
  return {
    id: row.id,
    title: row.title,
    altText: row.alt_text || row.title,
    imageUrl: row.image_url,
    width: row.width || 800,
    height: row.height || 800,
    authorHandle: row.author_handle,
    authorName: row.author_name || row.author_handle,
    tags: row.tags || [],
    categories: (row.categories || ['New']) as MemeCategory[],
    likesCount: row.likes_count || 0,
    createdAt: row.created_at,
    isNsfw: Boolean(row.is_nsfw),
    isVaultPick: Boolean(row.is_vault_pick),
  };
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [remoteMemes, setRemoteMemes] = useState<Meme[] | null>(null);
  const [userMemes, setUserMemes] = useState<Meme[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [followedHandles, setFollowedHandles] = useState<Set<string>>(new Set());
  const [followerCounts, setFollowerCounts] = useState<Record<string, number>>({});
  const [viewsByMeme, setViewsByMeme] = useState<Record<string, number>>({});
  const [revealedNsfwIds, setRevealedNsfwIds] = useState<Set<string>>(new Set());
  const [collections, setCollections] = useState<MemeCollection[]>(SEED_COLLECTIONS);
  const [user, setUser] = useState<VaultUser | null>(null);
  const [lightboxMemeId, setLightboxMemeId] = useState<string | null>(null);
  const [lightboxList, setLightboxList] = useState<Meme[]>(SEED_MEMES);
  const [reports, setReports] = useState<MemeReport[]>([]);
  const [actionTimestamps, setActionTimestamps] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const supabaseReady = isSupabaseConfigured();

  // Initial local hydration
  useEffect(() => {
    try {
      const savedMemes = localStorage.getItem(STORAGE_MEMES);
      if (savedMemes) setUserMemes(JSON.parse(savedMemes));

      const savedLikes = localStorage.getItem(STORAGE_LIKES);
      if (savedLikes) setLikedIds(new Set(JSON.parse(savedLikes)));

      const savedFollowing = localStorage.getItem(STORAGE_FOLLOWING);
      if (savedFollowing) setFollowedHandles(new Set(JSON.parse(savedFollowing)));

      const savedViews = localStorage.getItem(STORAGE_VIEWS);
      if (savedViews) setViewsByMeme(JSON.parse(savedViews));

      const savedCollections = localStorage.getItem(STORAGE_COLLECTIONS);
      if (savedCollections) setCollections(JSON.parse(savedCollections));

      const savedUser = localStorage.getItem(STORAGE_USER);
      if (savedUser && !supabaseReady) setUser(JSON.parse(savedUser));

      const savedReports = localStorage.getItem(STORAGE_REPORTS);
      if (savedReports) setReports(JSON.parse(savedReports));

      const savedRate = localStorage.getItem(STORAGE_RATE);
      if (savedRate) {
        const now = Date.now();
        setActionTimestamps(
          (JSON.parse(savedRate) as number[]).filter((t) => now - t < RATE_WINDOW_MS)
        );
      }
    } catch {
      // Ignore storage parsing issues
    }
    setHydrated(true);
  }, [supabaseReady]);

  // Load live data from Supabase
  const refreshFromSupabase = useCallback(async () => {
    if (!supabaseReady) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const [{ data: memeRows }, { data: followRows }, { data: authData }] = await Promise.all([
      supabase.from('memes').select('*').order('created_at', { ascending: false }),
      supabase.from('followers').select('follower_id, following_handle'),
      supabase.auth.getUser(),
    ]);

    if (memeRows && memeRows.length > 0) {
      setRemoteMemes((memeRows as DbMemeRow[]).map(mapDbMeme));
      const vMap: Record<string, number> = {};
      for (const r of memeRows as DbMemeRow[]) {
        vMap[r.id] = r.views_count || 0;
      }
      setViewsByMeme(vMap);
    }

    if (followRows) {
      const counts: Record<string, number> = {};
      const myFollows = new Set<string>();
      const uid = authData.user?.id;
      for (const row of followRows as { follower_id: string; following_handle: string }[]) {
        const h = row.following_handle.toLowerCase();
        counts[h] = (counts[h] || 0) + 1;
        if (uid && row.follower_id === uid) myFollows.add(h);
      }
      setFollowerCounts(counts);
      if (uid) setFollowedHandles(myFollows);
    }

    if (authData.user) {
      const uid = authData.user.id;
      const [{ data: profile }, { data: myLikes }, { data: myCols }] = await Promise.all([
        supabase.from('profiles').select('handle, display_name, bio').eq('id', uid).maybeSingle(),
        supabase.from('meme_likes').select('meme_id').eq('user_id', uid),
        supabase
          .from('collections')
          .select('id, owner_handle, name, description, is_public, created_at, collection_items(meme_id)'),
      ]);

      const handle =
        profile?.handle ||
        authData.user.user_metadata?.handle ||
        authData.user.email?.split('@')[0] ||
        'member';
      setUser({
        id: uid,
        handle,
        displayName: profile?.display_name || handle,
        bio: profile?.bio || 'Member of MemesVault.',
        isLocalDemo: false,
      });

      if (myLikes) {
        setLikedIds(new Set((myLikes as { meme_id: string }[]).map((l) => l.meme_id)));
      }
      if (myCols && myCols.length > 0) {
        setCollections(
          (
            myCols as {
              id: string;
              owner_handle: string;
              name: string;
              description: string;
              is_public: boolean;
              created_at: string;
              collection_items: { meme_id: string }[];
            }[]
          ).map((c) => ({
            id: c.id,
            ownerHandle: c.owner_handle,
            name: c.name,
            description: c.description,
            isPublic: c.is_public,
            createdAt: c.created_at,
            memeIds: (c.collection_items || []).map((it) => it.meme_id),
          }))
        );
      }
    }
  }, [supabaseReady]);

  useEffect(() => {
    refreshFromSupabase();
  }, [refreshFromSupabase]);

  const memes = useMemo(() => {
    if (supabaseReady && remoteMemes) return remoteMemes;
    const merged = [...userMemes, ...SEED_MEMES];
    return merged.map((m) => ({
      ...m,
      likesCount: m.likesCount + (likedIds.has(m.id) ? 1 : 0),
    }));
  }, [supabaseReady, remoteMemes, userMemes, likedIds]);

  const checkRateLimit = useCallback((): { ok: boolean; remaining: number } => {
    const now = Date.now();
    const active = actionTimestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (active.length >= RATE_MAX_ACTIONS) {
      return { ok: false, remaining: 0 };
    }
    const next = [...active, now];
    setActionTimestamps(next);
    try {
      localStorage.setItem(STORAGE_RATE, JSON.stringify(next));
    } catch {
      // Ignore storage quota
    }
    return { ok: true, remaining: RATE_MAX_ACTIONS - next.length };
  }, [actionTimestamps]);

  const rateLimitRemaining = useMemo(() => {
    const now = Date.now();
    const active = actionTimestamps.filter((t) => now - t < RATE_WINDOW_MS);
    return Math.max(0, RATE_MAX_ACTIONS - active.length);
  }, [actionTimestamps]);

  const toggleLike = useCallback(
    (id: string) => {
      const wasLiked = likedIds.has(id);

      // Optimistic update
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (wasLiked) next.delete(id);
        else next.add(id);
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_LIKES, JSON.stringify([...next]));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady) {
        setRemoteMemes((prev) =>
          prev
            ? prev.map((m) =>
                m.id === id
                  ? { ...m, likesCount: Math.max(0, m.likesCount + (wasLiked ? -1 : 1)) }
                  : m
              )
            : prev
        );
        const supabase = createSupabaseBrowserClient();
        if (supabase && user && !user.isLocalDemo) {
          if (wasLiked) {
            supabase
              .from('meme_likes')
              .delete()
              .eq('meme_id', id)
              .eq('user_id', user.id)
              .then(() => {});
          } else {
            supabase
              .from('meme_likes')
              .insert({ meme_id: id, user_id: user.id })
              .then(() => {});
          }
        }
      }
    },
    [likedIds, supabaseReady, user]
  );

  const toggleFollow = useCallback(
    (rawHandle: string) => {
      const key = rawHandle.trim().toLowerCase();
      if (!key) return;
      const wasFollowing = followedHandles.has(key);

      setFollowedHandles((prev) => {
        const next = new Set(prev);
        if (wasFollowing) next.delete(key);
        else next.add(key);
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_FOLLOWING, JSON.stringify([...next]));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      setFollowerCounts((prev) => ({
        ...prev,
        [key]: Math.max(0, (prev[key] || 0) + (wasFollowing ? -1 : 1)),
      }));

      if (supabaseReady && user && !user.isLocalDemo) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          if (wasFollowing) {
            supabase
              .from('followers')
              .delete()
              .eq('follower_id', user.id)
              .eq('following_handle', key)
              .then(() => {});
          } else {
            supabase
              .from('followers')
              .insert({ follower_id: user.id, following_handle: key })
              .then(() => {});
          }
        }
      }
    },
    [followedHandles, supabaseReady, user]
  );

  const revealNsfw = useCallback((id: string) => {
    setRevealedNsfwIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const openLightbox = useCallback(
    (id: string, list?: Meme[]) => {
      setLightboxList(list && list.length > 0 ? list : memes);
      setLightboxMemeId(id);
      setViewsByMeme((prev) => {
        const next = { ...prev, [id]: (prev[id] || 0) + 1 };
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_VIEWS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          supabase.rpc('increment_meme_view', { target_meme_id: id }).then(({ data }) => {
            if (typeof data === 'number') {
              setViewsByMeme((prev) => ({ ...prev, [id]: data }));
            }
          });
        }
      }
    },
    [memes, supabaseReady]
  );

  const closeLightbox = useCallback(() => {
    setLightboxMemeId(null);
  }, []);

  const navigateLightbox = useCallback(
    (direction: 1 | -1) => {
      if (!lightboxMemeId || lightboxList.length === 0) return;
      const idx = lightboxList.findIndex((m) => m.id === lightboxMemeId);
      if (idx === -1) return;
      const nextIdx = (idx + direction + lightboxList.length) % lightboxList.length;
      setLightboxMemeId(lightboxList[nextIdx].id);
    },
    [lightboxMemeId, lightboxList]
  );

  const addMeme = useCallback(
    async (input: {
      title: string;
      altText: string;
      imageUrl: string;
      width: number;
      height: number;
      tags: string[];
      isNsfw: boolean;
    }): Promise<{ ok: boolean; meme?: Meme; error?: string }> => {
      const rate = checkRateLimit();
      if (!rate.ok) {
        return {
          ok: false,
          error: 'Rate limit reached (5 uploads per minute). Take a breather and try again shortly.',
        };
      }

      const categoryMap: Record<string, MemeCategory> = {
        Wholesome: 'Wholesome',
        'Dev humor': 'Dev humor',
        Classic: 'Classics',
        Relatable: 'Relatable',
      };
      const categories: MemeCategory[] = ['Trending', 'New'];
      for (const tag of input.tags) {
        const mapped = categoryMap[tag];
        if (mapped && !categories.includes(mapped)) categories.push(mapped);
      }

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: 'Database unavailable.' };
        if (!user || user.isLocalDemo) {
          return {
            ok: false,
            error: 'Sign in with a username first so everyone can see your post under your name.',
          };
        }

        const blob = dataUrlToBlob(input.imageUrl);
        const ext = blob.type.includes('png')
          ? 'png'
          : blob.type.includes('gif')
            ? 'gif'
            : blob.type.includes('webp')
              ? 'webp'
              : 'jpg';
        const objectPath = `${user.id}/${Date.now()}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('memes')
          .upload(objectPath, blob, { contentType: blob.type, upsert: false });
        if (uploadErr) {
          return { ok: false, error: uploadErr.message || 'Image upload failed.' };
        }

        const { data: pub } = supabase.storage.from('memes').getPublicUrl(objectPath);
        const memeId = `mv-upload-${Date.now()}`;

        const { data: inserted, error: insertErr } = await supabase
          .from('memes')
          .insert({
            id: memeId,
            user_id: user.id,
            author_handle: user.handle,
            author_name: user.displayName,
            title: input.title.trim(),
            alt_text: input.altText.trim() || input.title.trim(),
            image_url: pub.publicUrl,
            width: input.width,
            height: input.height,
            tags: input.tags,
            categories,
            is_nsfw: input.isNsfw,
          })
          .select('*')
          .single();

        if (insertErr || !inserted) {
          return { ok: false, error: insertErr?.message || 'Could not save meme post.' };
        }

        const mapped = mapDbMeme(inserted as DbMemeRow);
        setRemoteMemes((prev) => [mapped, ...(prev || [])]);
        return { ok: true, meme: mapped };
      }

      // Local fallback
      const activeHandle = user?.handle || 'curator';
      const newMeme: Meme = {
        id: `mv-upload-${Date.now()}`,
        title: input.title.trim(),
        altText: input.altText.trim() || input.title.trim(),
        imageUrl: input.imageUrl,
        width: input.width,
        height: input.height,
        authorHandle: activeHandle,
        authorName: user?.displayName || activeHandle,
        tags: input.tags,
        categories,
        likesCount: 0,
        createdAt: new Date().toISOString(),
        isNsfw: input.isNsfw,
        isPlaceholder: false,
      };

      const nextList = [newMeme, ...userMemes];
      try {
        localStorage.setItem(STORAGE_MEMES, JSON.stringify(nextList));
      } catch {
        return {
          ok: false,
          error:
            'Browser storage is full. Try a smaller image, or delete an older local upload before posting.',
        };
      }

      setUserMemes(nextList);
      return { ok: true, meme: newMeme };
    },
    [checkRateLimit, supabaseReady, user, userMemes]
  );

  const deleteMeme = useCallback(
    async (memeId: string) => {
      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (supabase && user && !user.isLocalDemo) {
          await supabase.from('memes').delete().eq('id', memeId).eq('user_id', user.id);
        }
        setRemoteMemes((prev) => (prev ? prev.filter((m) => m.id !== memeId) : prev));
      }

      setUserMemes((prev) => {
        const next = prev.filter((m) => m.id !== memeId);
        try {
          localStorage.setItem(STORAGE_MEMES, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
      setLikedIds((prev) => {
        if (!prev.has(memeId)) return prev;
        const next = new Set(prev);
        next.delete(memeId);
        return next;
      });
      setLightboxMemeId((curr) => (curr === memeId ? null : curr));
    },
    [supabaseReady, user]
  );

  const toggleSaveToCollection = useCallback(
    (collectionId: string, memeId: string) => {
      let added = false;
      setCollections((prev) => {
        const next = prev.map((col) => {
          if (col.id !== collectionId) return col;
          const exists = col.memeIds.includes(memeId);
          added = !exists;
          return {
            ...col,
            memeIds: exists
              ? col.memeIds.filter((id) => id !== memeId)
              : [memeId, ...col.memeIds],
          };
        });
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_COLLECTIONS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady && user && !user.isLocalDemo) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          if (added) {
            supabase
              .from('collection_items')
              .insert({ collection_id: collectionId, meme_id: memeId })
              .then(() => {});
          } else {
            supabase
              .from('collection_items')
              .delete()
              .eq('collection_id', collectionId)
              .eq('meme_id', memeId)
              .then(() => {});
          }
        }
      }
    },
    [supabaseReady, user]
  );

  const createCollection = useCallback(
    (name: string, description: string, isPublic: boolean): MemeCollection => {
      const created: MemeCollection = {
        id: `col-${Date.now()}`,
        name: name.trim(),
        description: description.trim() || 'Curated meme board.',
        isPublic,
        ownerHandle: user?.handle || 'curator',
        memeIds: [],
        createdAt: new Date().toISOString(),
      };
      setCollections((prev) => {
        const next = [created, ...prev];
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_COLLECTIONS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady && user && !user.isLocalDemo) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          supabase
            .from('collections')
            .insert({
              id: created.id,
              owner_id: user.id,
              owner_handle: user.handle,
              name: created.name,
              description: created.description,
              is_public: created.isPublic,
            })
            .then(() => {});
        }
      }
      return created;
    },
    [supabaseReady, user]
  );

  const toggleCollectionPrivacy = useCallback(
    (collectionId: string) => {
      let nextPrivacy = true;
      setCollections((prev) => {
        const next = prev.map((col) => {
          if (col.id !== collectionId) return col;
          nextPrivacy = !col.isPublic;
          return { ...col, isPublic: nextPrivacy };
        });
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_COLLECTIONS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady && user && !user.isLocalDemo) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          supabase
            .from('collections')
            .update({ is_public: nextPrivacy })
            .eq('id', collectionId)
            .eq('owner_id', user.id)
            .then(() => {});
        }
      }
    },
    [supabaseReady, user]
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setCollections((prev) => {
        const next = prev.filter((col) => col.id !== collectionId);
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_COLLECTIONS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady && user && !user.isLocalDemo) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          supabase
            .from('collections')
            .delete()
            .eq('id', collectionId)
            .eq('owner_id', user.id)
            .then(() => {});
        }
      }
    },
    [supabaseReady, user]
  );

  const submitReport = useCallback(
    (memeId: string, reason: ReportReason, details: string) => {
      const rate = checkRateLimit();
      if (!rate.ok) {
        return {
          ok: false,
          error: 'Rate limit reached. Please wait a minute before sending another report.',
        };
      }
      const rep: MemeReport = {
        id: `rep-${Date.now()}`,
        memeId,
        reason,
        details: details.trim(),
        createdAt: new Date().toISOString(),
      };
      setReports((prev) => {
        const next = [rep, ...prev];
        if (!supabaseReady) {
          try {
            localStorage.setItem(STORAGE_REPORTS, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          supabase
            .from('meme_reports')
            .insert({
              meme_id: memeId,
              reporter_id: user && !user.isLocalDemo ? user.id : null,
              reason,
              details: details.trim(),
            })
            .then(() => {});
        }
      }
      return { ok: true };
    },
    [checkRateLimit, supabaseReady, user]
  );

  const checkUsernameAvailable = useCallback(
    async (raw: string): Promise<boolean> => {
      const key = normalizeUsername(raw);
      if (!key || validateUsername(raw)) return false;
      if (RESERVED_USERNAMES.has(key)) return false;

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return false;
        const { data } = await supabase
          .from('profiles')
          .select('id')
          .eq('handle', key)
          .maybeSingle();
        return !data;
      }

      const accounts = loadAccounts();
      return !accounts[key];
    },
    [supabaseReady]
  );

  const signUpWithUsername = useCallback(
    async (username: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const formatError = validateUsername(username);
      if (formatError) return { ok: false, error: formatError };
      if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }

      const key = normalizeUsername(username);
      if (RESERVED_USERNAMES.has(key)) {
        return { ok: false, error: 'That username is reserved. Please pick another one.' };
      }

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: 'Auth service unavailable.' };

        const available = await checkUsernameAvailable(key);
        if (!available) {
          return { ok: false, error: 'That username is already taken. Try a different one.' };
        }

        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: internalEmailFor(key),
          password,
          options: { data: { handle: key, display_name: username.trim() } },
        });
        if (signUpErr) {
          if (signUpErr.message.toLowerCase().includes('already')) {
            return { ok: false, error: 'That username is already taken. Try a different one.' };
          }
          return { ok: false, error: signUpErr.message };
        }

        let session = data.session;
        const authUser = data.user;
        if (authUser && !session) {
          // If Supabase auto-confirmed the account via DB trigger, immediately grab a session.
          const { data: signInData } = await supabase.auth.signInWithPassword({
            email: internalEmailFor(key),
            password,
          });
          session = signInData.session;
        }
        if (!authUser || !session) {
          return {
            ok: false,
            error:
              'Account created, but email confirmation is still enabled on Supabase. Reconnect Supabase so I can auto-confirm signups (or turn off "Confirm email" in Supabase Auth).',
          };
        }

        const { error: profileErr } = await supabase.from('profiles').insert({
          id: authUser.id,
          handle: key,
          display_name: username.trim(),
          bio: 'Member of MemesVault.',
        });
        if (profileErr) {
          return {
            ok: false,
            error: profileErr.message.includes('duplicate')
              ? 'That username is already taken. Try a different one.'
              : profileErr.message,
          };
        }

        await refreshFromSupabase();
        return { ok: true };
      }

      // Local fallback
      const accounts = loadAccounts();
      if (accounts[key]) {
        return { ok: false, error: 'That username is already taken. Try a different one.' };
      }
      const passwordHash = await hashPassword(password, key);
      const displayName = username.trim();
      accounts[key] = {
        username: key,
        displayName,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_ACCOUNTS, JSON.stringify(accounts));
      const nextUser: VaultUser = {
        id: `user-${key}`,
        handle: key,
        displayName,
        bio: 'Member of MemesVault.',
        isLocalDemo: true,
      };
      setUser(nextUser);
      localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser));
      return { ok: true };
    },
    [supabaseReady, checkUsernameAvailable, refreshFromSupabase]
  );

  const signInWithUsername = useCallback(
    async (username: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const key = normalizeUsername(username);
      if (!key) return { ok: false, error: 'Enter your username.' };
      if (!password) return { ok: false, error: 'Enter your password.' };

      if (supabaseReady) {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return { ok: false, error: 'Auth service unavailable.' };
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: internalEmailFor(key),
          password,
        });
        if (signInErr) {
          return { ok: false, error: 'Username or password is incorrect.' };
        }
        await refreshFromSupabase();
        return { ok: true };
      }

      // Local fallback
      const accounts = loadAccounts();
      const account = accounts[key];
      if (!account) {
        return { ok: false, error: 'Username or password is incorrect.' };
      }
      const passwordHash = await hashPassword(password, key);
      if (passwordHash !== account.passwordHash) {
        return { ok: false, error: 'Username or password is incorrect.' };
      }
      const nextUser: VaultUser = {
        id: `user-${key}`,
        handle: account.username,
        displayName: account.displayName,
        bio: 'Member of MemesVault.',
        isLocalDemo: true,
      };
      setUser(nextUser);
      localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser));
      return { ok: true };
    },
    [supabaseReady, refreshFromSupabase]
  );

  const signOut = useCallback(async () => {
    if (supabaseReady) {
      const supabase = createSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    setUser(null);
    setLikedIds(new Set());
    try {
      localStorage.removeItem(STORAGE_USER);
    } catch {
      // Ignore
    }
  }, [supabaseReady]);

  const value = useMemo<VaultContextValue>(
    () => ({
      memes: hydrated ? memes : SEED_MEMES,
      collections,
      likedIds,
      revealedNsfwIds,
      followedHandles,
      followerCounts,
      viewsByMeme,
      user,
      lightboxMemeId,
      lightboxList,
      reports,
      supabaseReady,
      rateLimitRemaining,
      toggleLike,
      toggleFollow,
      revealNsfw,
      openLightbox,
      closeLightbox,
      navigateLightbox,
      addMeme,
      deleteMeme,
      toggleSaveToCollection,
      createCollection,
      deleteCollection,
      toggleCollectionPrivacy,
      submitReport,
      signInWithUsername,
      signUpWithUsername,
      checkUsernameAvailable,
      signOut,
    }),
    [
      hydrated,
      memes,
      collections,
      likedIds,
      revealedNsfwIds,
      followedHandles,
      followerCounts,
      viewsByMeme,
      user,
      lightboxMemeId,
      lightboxList,
      reports,
      supabaseReady,
      rateLimitRemaining,
      toggleLike,
      toggleFollow,
      revealNsfw,
      openLightbox,
      closeLightbox,
      navigateLightbox,
      addMeme,
      deleteMeme,
      toggleSaveToCollection,
      createCollection,
      deleteCollection,
      toggleCollectionPrivacy,
      submitReport,
      signInWithUsername,
      signUpWithUsername,
      checkUsernameAvailable,
      signOut,
    ]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
