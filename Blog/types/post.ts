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
  tags: PostTag[];
  readTime: string;       // dihitung Server dari panjang content
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Response dari GET /posts/:slug (detail) ───────────────────────────────────
export interface PostDetail extends PostSummary {
  content: string;
  resources: PostResource[];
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
