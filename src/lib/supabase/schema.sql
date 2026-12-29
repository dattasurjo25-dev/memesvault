-- MemesVault Supabase Schema
-- Run this in your Supabase SQL Editor when connecting a live project.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  handle text unique not null,
  display_name text not null,
  bio text default '',
  created_at timestamptz default now()
);

create table if not exists public.memes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  author_handle text not null,
  title text not null,
  alt_text text not null,
  image_url text not null,
  thumb_url text,
  width int not null default 800,
  height int not null default 800,
  tags text[] not null default '{}',
  categories text[] not null default '{}',
  likes_count int not null default 0,
  is_nsfw boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists public.meme_likes (
  meme_id uuid references public.memes(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (meme_id, user_id)
);

create table if not exists public.collections (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id) on delete cascade,
  owner_handle text not null,
  name text not null,
  description text default '',
  is_public boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists public.collection_items (
  collection_id uuid references public.collections(id) on delete cascade,
  meme_id uuid references public.memes(id) on delete cascade,
  added_at timestamptz default now(),
  primary key (collection_id, meme_id)
);

create table if not exists public.meme_reports (
  id uuid default gen_random_uuid() primary key,
  meme_id uuid references public.memes(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  details text default '',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.memes enable row level security;
alter table public.meme_likes enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.meme_reports enable row level security;

create policy "Public profiles readable" on public.profiles for select using (true);
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id);

create policy "Memes readable by all" on public.memes for select using (true);
create policy "Authenticated users insert memes" on public.memes for insert with check (auth.role() = 'authenticated');

create policy "Public collections or owned readable" on public.collections for select using (is_public or auth.uid() = owner_id);
create policy "Owners manage collections" on public.collections for all using (auth.uid() = owner_id);

-- Storage bucket: create a public bucket named "memes" in Supabase Dashboard -> Storage.
