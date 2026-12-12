// =============================================================================
// KairoshiPortfolio Admin — Series API
// =============================================================================

import { apiFetch } from './client';
import type { ApiResponse, PaginatedResponse, PostCategory, PostStatus, PostSummary } from './posts';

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

export interface SeriesPart {
  id: string;
  seriesId: string;
  postId: string;
  order: number;
  post: PostSummary;
  createdAt: string;
}

export interface SeriesDetail extends Omit<SeriesSummary, 'totalPosts'> {
  posts: SeriesPart[];
}

export interface SeriesQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: PostCategory;
  status?: PostStatus;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateSeriesDto {
  title: string;
  slug: string;
  description: string;
  coverImage?: string;
  category: PostCategory;
  status?: PostStatus;
  featured?: boolean;
  postIds?: string[];
}

export type UpdateSeriesDto = Partial<CreateSeriesDto>;

export interface ReorderSeriesDto {
  items: { postId: string; order: number }[];
}

// ── Queries ────────────────────────────────────────────────────────────────────

export async function getSeriesAdmin(query: SeriesQuery = {}): Promise<PaginatedResponse<SeriesSummary>> {
  return apiFetch('/series/admin/all', {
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

export async function getSeriesByIdAdmin(id: string): Promise<ApiResponse<SeriesDetail>> {
  return apiFetch(`/series/admin/${id}`);
}

// ── Mutations ──────────────────────────────────────────────────────────────────

export async function createSeries(dto: CreateSeriesDto): Promise<ApiResponse<SeriesDetail>> {
  return apiFetch('/series', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export async function updateSeries(id: string, dto: UpdateSeriesDto): Promise<ApiResponse<SeriesDetail>> {
  return apiFetch(`/series/admin/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export async function reorderSeries(id: string, dto: ReorderSeriesDto): Promise<ApiResponse<SeriesDetail>> {
  return apiFetch(`/series/admin/${id}/reorder`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

export async function deleteSeries(id: string): Promise<ApiResponse<null>> {
  return apiFetch(`/series/admin/${id}`, { method: 'DELETE' });
}
