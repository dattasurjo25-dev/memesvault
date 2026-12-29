export type MemeCategory =
  | 'Trending'
  | 'New'
  | 'Classics'
  | 'Wholesome'
  | 'Dev humor'
  | 'Relatable';

export type SortOption = 'trending' | 'new' | 'top-week';

export interface MemeCollection {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  ownerHandle: string;
  memeIds: string[];
  createdAt: string;
}

export interface VaultUser {
  id: string;
  email?: string;
  handle: string;
  displayName: string;
  bio: string;
  isLocalDemo?: boolean;
}

export interface Meme {
  id: string;
  title: string;
  altText: string;
  imageUrl: string;
  width: number;
  height: number;
  authorHandle: string;
  authorName: string;
  tags: string[];
  categories: MemeCategory[];
  likesCount: number;
  createdAt: string;
  isNsfw: boolean;
  isPlaceholder?: boolean;
  isVaultPick?: boolean;
}

export type ReportReason =
  | 'Copyright or ownership'
  | 'Unmarked NSFW or sensitive'
  | 'Harassment or hate'
  | 'Spam or misleading'
  | 'Other';

export interface MemeReport {
  id: string;
  memeId: string;
  reason: ReportReason;
  details: string;
  createdAt: string;
}
