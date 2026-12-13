// =============================================================================
// KairoshiPortfolio Blog — Post Types
// =============================================================================
// Types ini di-derive dari response Server (PostsService + TagsService).
// Field `readTime` di-inject Server, bukan dari DB langsung.

export type PostCategory = 'DEVELOPMENT' | 'CREATIVITY';

export type PostStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'ONGOING'
  | 'RESOLVED'
  | 'ARCHIVED'
  | 'CRITICAL';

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

// ── Response dari GET /posts (listing) ────────────────────────────────────────
export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  category: PostCategory;
  status: PostStatus;
  featured: boolean;
  expectedDate: string | null;  // Tanggal rilis yang dijadwalkan (untuk artikel ONGOING)
  tags: PostTag[];
  readTime: string;       // dihitung Server dari panjang content
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SeriesPlaylistPart {
  order: number;
  id: string;
  title: string;
  slug: string;
}

export interface PostSeriesContext {
  id: string;
  title: string;
  slug: string;
  currentOrder: number;
  totalParts: number;
  previousPost: { title: string; slug: string } | null;
  nextPost: { title: string; slug: string } | null;
  parts: SeriesPlaylistPart[];
}

// ── Response dari GET /posts/:slug (detail) ───────────────────────────────────
export interface PostDetail extends PostSummary {
  content: string;
  resources: PostResource[];
  series?: PostSeriesContext | null;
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

export interface SeriesDetailItem {
  order: number;
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    category: PostCategory;
    status: PostStatus;
    publishedAt: string | null;
    createdAt: string;
  };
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
