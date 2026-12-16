// =============================================================================
// KairoshiPortfolio Blog — Post Types
// =============================================================================
// Types ini di-derive dari response Server (PostsService + TagsService).
// Field `readTime` di-inject Server, bukan dari DB langsung.
// Listing dikembalikan per translationGroupId (satu grup = satu item).

export type PostCategory = 'DEVELOPMENT' | 'CREATIVITY';

export type PostStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'ONGOING'
  | 'RESOLVED'
  | 'ARCHIVED'
  | 'CRITICAL';

export type ContentLanguage = 'ID' | 'EN';

export interface PostTag {
  id: string;
  slug: string;
  label: string;
}

export type ResourceType =
  | 'LIVE_DEMO'
  | 'SOURCE_CODE'
  | 'ASSETS'
  | 'DOCUMENTATION'
  | 'DESIGN'
  | 'OTHER';

export interface PostResource {
  type: ResourceType;
  url: string;
  description?: string;
}

// ── Translation variant (ringkasan per bahasa dalam satu grup) ────────────────
export interface PostTranslationVariant {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  language: ContentLanguage;
  translationGroupId: string;
  status: PostStatus;
  readTime: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  expectedDate: string | null;
  tags: PostTag[];
  featured: boolean;
  category: PostCategory;
}

// ── Response dari GET /posts (listing) ────────────────────────────────────────
// Setiap item mewakili satu translationGroupId. `translations` berisi semua
// versi bahasa termasuk dirinya sendiri, diurutkan ID → EN.
export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  category: PostCategory;
  status: PostStatus;
  featured: boolean;
  language: ContentLanguage;
  translationGroupId: string;
  expectedDate: string | null;
  tags: PostTag[];
  readTime: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  translations: PostTranslationVariant[];
}

// ── Series navigation parts (satu part = satu grup terjemahan) ─────────────────
export interface SeriesTranslationRef {
  language: ContentLanguage;
  title: string;
  slug: string;
}

export interface SeriesPlaylistPart {
  order: number;
  groupId: string;
  id: string;
  title: string;
  slug: string;
  translations: SeriesTranslationRef[];
}

export interface SeriesNavRef {
  title: string;
  slug: string;
  translations: SeriesTranslationRef[];
}

export interface PostSeriesContext {
  id: string;
  title: string;
  slug: string;
  currentOrder: number;
  totalParts: number;
  previousPost: SeriesNavRef | null;
  nextPost: SeriesNavRef | null;
  parts: SeriesPlaylistPart[];
}

// ── Translation link (sibling bahasa untuk artikel detail) ────────────────────
export interface PostTranslationLink {
  language: ContentLanguage;
  slug: string;
  status: PostStatus;
}

// ── Response dari GET /posts/:slug (detail) ───────────────────────────────────
export interface PostDetail extends PostSummary {
  content: string;
  resources: PostResource[];
  series?: PostSeriesContext | null;
  translations: PostTranslationVariant[];
}

// ── Series (Case Studies / Article Playlist) ──────────────────────────────────
export interface SeriesSummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  category: PostCategory;
  status: PostStatus;
  featured: boolean;
  totalPosts: number;
  createdAt: string;
  updatedAt: string;
}

export interface SeriesPartPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  category: PostCategory;
  status: PostStatus;
  language: ContentLanguage;
  translationGroupId: string;
  publishedAt: string | null;
  createdAt: string;
}

export interface SeriesDetailItem {
  order: number;
  groupId: string;
  post: SeriesPartPost;
  translations: SeriesPartPost[];
}

export interface SeriesDetail extends Omit<SeriesSummary, 'totalPosts'> {
  totalParts: number;
  parts: SeriesDetailItem[];
}

// ── Response dari GET /tags ───────────────────────────────────────────────────
export interface TagWithCount {
  id: string;
  slug: string;
  label: string;
  count: number;
}

// ── Wrapper response dari Server (ApiResponse shape) ──────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

export interface ArticleSeriesBadge {
  title: string;
  slug: string;
  order: number;
  totalParts: number;
}

export interface CategoryCount {
  id: 'development' | 'creativity';
  category: PostCategory;
  count: number;
}

export interface ArchiveOverviewStats {
  totalArticles: number;
  categoriesCount: number;
  categoryCounts: CategoryCount[];
  lastUpdatedAt: string | null;
}

// ── Query params untuk GET /posts ─────────────────────────────────────────────
export interface PostQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  category?: PostCategory;
  tags?: string[];
  featured?: boolean;
}
