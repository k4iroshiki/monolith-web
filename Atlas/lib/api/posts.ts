// =============================================================================
// KairoshiPortfolio Admin — Posts API
// =============================================================================

import { apiFetch } from './client';

export type PostCategory = 'DEVELOPMENT' | 'CREATIVITY';
export type PostStatus = 'DRAFT' | 'ACTIVE' | 'ONGOING' | 'RESOLVED' | 'ARCHIVED' | 'CRITICAL';
export type ContentLanguage = 'ID' | 'EN';

export interface PostTag {
  id: string;
  slug: string;
  label: string;
}

/** Ringkasan tiap versi bahasa dalam satu translationGroupId. */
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

/** Daftar bahasa yang tersedia per grup (agar UI bisa render badge ID/EN/ID+EN). */
export interface AvailableLanguage {
  language: ContentLanguage;
  slug: string;
  status: PostStatus;
}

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
  tags: PostTag[];
  readTime: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  translations: PostTranslationVariant[];
  availableLanguages: AvailableLanguage[];
}

export type ResourceType = 'LIVE_DEMO' | 'SOURCE_CODE' | 'ASSETS' | 'DOCUMENTATION' | 'DESIGN' | 'OTHER';

export interface PostResource {
  type: ResourceType;
  url: string;
  description?: string;
}

export interface PostDetail extends PostSummary {
  content: string;
  resources: PostResource[];
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface PostQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: PostCategory;
  status?: PostStatus;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreatePostDto {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: PostCategory;
  status?: PostStatus;
  featured?: boolean;
  language?: ContentLanguage;
  translationGroupId?: string;
  tagSlugs?: string[];
  resources?: PostResource[];
}

export type UpdatePostDto = Partial<CreatePostDto>;

export interface ForkPostDto {
  targetLanguage: ContentLanguage;
}

// ── Queries ────────────────────────────────────────────────────────────────────

export async function getPostsAdmin(query: PostQuery = {}): Promise<PaginatedResponse<PostSummary>> {
  return apiFetch('/posts/admin/all', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search && { search: query.search }),
      ...(query.category && { category: query.category }),
      ...(query.status && { status: query.status }),
      sortBy: query.sortBy ?? 'createdAt',
      sortOrder: query.sortOrder ?? 'desc',
    },
  });
}

export async function getPostBySlugAdmin(slug: string): Promise<ApiResponse<PostDetail>> {
  return apiFetch(`/posts/admin/${slug}`);
}

export async function getPostStats(): Promise<ApiResponse<{
  total: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
}>> {
  return apiFetch('/posts/admin/stats');
}

// ── Mutations ──────────────────────────────────────────────────────────────────

export async function createPost(dto: CreatePostDto): Promise<ApiResponse<PostDetail>> {
  return apiFetch('/posts', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function updatePost(slug: string, dto: UpdatePostDto): Promise<ApiResponse<PostDetail>> {
  return apiFetch(`/posts/admin/${slug}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export async function deletePost(slug: string): Promise<ApiResponse<null>> {
  return apiFetch(`/posts/admin/${slug}`, { method: 'DELETE' });
}

export async function forkPost(slug: string, dto: ForkPostDto): Promise<ApiResponse<PostDetail>> {
  return apiFetch(`/posts/admin/${slug}/fork`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
