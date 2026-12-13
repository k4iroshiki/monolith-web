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
import { getPostBySlug } from './posts';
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

export interface SeriesPartPreview {
  order: number;
  title: string;
  slug: string;
}

/**
 * Ambil daftar judul bagian untuk setiap series pada halaman listing.
 */
export async function getSeriesPartsPreviewMap(
  slugs: string[],
): Promise<Record<string, SeriesPartPreview[]>> {
  if (slugs.length === 0) return {};

  const results = await Promise.allSettled(
    slugs.map((slug) => getSeriesBySlug(slug)),
  );

  const map: Record<string, SeriesPartPreview[]> = {};
  results.forEach((result, index) => {
    const slug = slugs[index];
    if (result.status === 'fulfilled' && result.value.data?.parts) {
      map[slug] = result.value.data.parts.map((p) => ({
        order: p.order,
        title: p.post.title,
        slug: p.post.slug,
      }));
    } else {
      map[slug] = [];
    }
  });

  return map;
}

/**
 * Ambil readTime tiap bagian pada detail series melalui getPostBySlug (ter-cache tag post:slug).
 */
export async function getSeriesPartsReadTimeMap(
  partSlugs: string[],
): Promise<Record<string, string>> {
  if (partSlugs.length === 0) return {};

  const results = await Promise.allSettled(
    partSlugs.map((slug) => getPostBySlug(slug)),
  );

  const map: Record<string, string> = {};
  results.forEach((result, index) => {
    const slug = partSlugs[index];
    if (result.status === 'fulfilled' && result.value.data?.readTime) {
      map[slug] = result.value.data.readTime;
    }
  });

  return map;
}
