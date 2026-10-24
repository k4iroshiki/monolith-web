// =============================================================================
// KairoshiPortfolio Blog — Series API
// =============================================================================
// Fungsi-fungsi ini dipakai di Server Components (fetch langsung saat render).
// Cache strategy: force-cache + tags → on-demand revalidation via /api/revalidate.
//
// Endpoint Server:
//   GET /series          — list published series (paginated)
//   GET /series/:slug    — detail series with all parts (ordered playlist)
// =============================================================================

import { apiFetch } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  PostCategory,
  SeriesDetail,
  SeriesSummary,
} from '@/types/post';

// ── Query params untuk GET /series ────────────────────────────────────────────
export interface SeriesQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  category?: PostCategory;
  featured?: boolean;
}

// ── Series ──────────────────────────────────────────────────────────────────

/**
 * Ambil daftar series publik (ACTIVE/ONGOING/RESOLVED).
 * Dipakai di /series page (Server Component).
 */
export async function getSeries(
  query: SeriesQuery = {},
): Promise<PaginatedResponse<SeriesSummary>> {
  return apiFetch<PaginatedResponse<SeriesSummary>>('/series', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 12,
      ...(query.search && { search: query.search }),
      ...(query.category && { category: query.category }),
      ...(query.featured !== undefined && { featured: query.featured }),
      sortBy: query.sortBy ?? 'createdAt',
      sortOrder: query.sortOrder ?? 'desc',
    },
    cache: 'force-cache',
    next: { tags: ['series'] },
  });
}

/**
 * Ambil detail series by slug (beserta semua parts/playlist).
 * Dipakai di /series/[slug] page (Server Component).
 */
export async function getSeriesBySlug(
  slug: string,
): Promise<ApiResponse<SeriesDetail>> {
  return apiFetch<ApiResponse<SeriesDetail>>(`/series/${slug}`, {
    cache: 'force-cache',
    next: { tags: ['series', `series:${slug}`] },
  });
}

/**
 * Ambil series featured saja (untuk homepage highlight).
 */
export async function getFeaturedSeries(
  limit = 3,
): Promise<PaginatedResponse<SeriesSummary>> {
  return getSeries({ featured: true, limit });
}

/**
 * Generate static params untuk halaman /series/[slug].
 * Dipakai di generateStaticParams() Next.js.
 */
export async function getAllSeriesSlugs(): Promise<string[]> {
  try {
    const res = await getSeries({ limit: 100 });
    return res.data.map((series) => series.slug);
  } catch {
    return [];
  }
}
