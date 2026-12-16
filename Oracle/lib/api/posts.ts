// =============================================================================
// KairoshiPortfolio Blog — Posts & Tags API
// =============================================================================
// Fungsi-fungsi ini dipakai di Server Components (fetch langsung saat render).
// Cache strategy: force-cache + tags → on-demand revalidation via /api/revalidate.
// Untuk client-side filtering, pakai hooks/use-posts.ts.

import { apiFetch } from './client';
import { getSeries, getSeriesBySlug } from './series';
import type {
  ApiResponse,
  ArchiveOverviewStats,
  ArticleSeriesBadge,
  PaginatedResponse,
  PostDetail,
  PostQuery,
  PostSummary,
  TagWithCount,
} from '@/types/post';

// ── Posts ──────────────────────────────────────────────────────────────────────

/**
 * Ambil daftar artikel publik (ACTIVE/ONGOING/RESOLVED).
 * Dipakai di /articles page (Server Component).
 * Response sudah dikelompokkan per translationGroupId oleh Server.
 */
export async function getPosts(
  query: PostQuery = {},
): Promise<PaginatedResponse<PostSummary>> {
  return apiFetch<PaginatedResponse<PostSummary>>('/posts', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 12,
      ...(query.search && { search: query.search }),
      ...(query.category && { category: query.category }),
      ...(query.tags?.length && { tags: query.tags }),
      ...(query.featured !== undefined && { featured: query.featured }),
      sortBy: query.sortBy ?? 'publishedAt',
      sortOrder: query.sortOrder ?? 'desc',
    },
    cache: 'force-cache',
    next: { tags: ['posts'] },
  });
}

/**
 * Ambil detail artikel by slug.
 * Dipakai di /articles/[slug] page (Server Component).
 */
export async function getPostBySlug(
  slug: string,
): Promise<ApiResponse<PostDetail>> {
  return apiFetch<ApiResponse<PostDetail>>(`/posts/${slug}`, {
    cache: 'force-cache',
    next: { tags: ['posts', `post:${slug}`] },
  });
}

/**
 * Ambil artikel featured saja (untuk homepage highlight).
 */
export async function getFeaturedPosts(
  limit = 3,
): Promise<PaginatedResponse<PostSummary>> {
  return getPosts({ featured: true, limit });
}

/**
 * Generate static params untuk halaman /articles/[slug].
 * Listing dikelompokkan per translationGroupId: tiap item mewakili satu grup.
 * Semua slug dari semua versi bahasa dalam `translations` perlu di-prerender.
 */
export async function getAllPostSlugs(): Promise<string[]> {
  try {
    const res = await getPosts({ limit: 100 });
    const slugs = new Set<string>();
    for (const item of res.data) {
      slugs.add(item.slug);
      for (const variant of item.translations ?? []) {
        slugs.add(variant.slug);
      }
    }
    return Array.from(slugs);
  } catch {
    return [];
  }
}

// ── Tags ───────────────────────────────────────────────────────────────────────

/**
 * Ambil semua tag dengan jumlah artikel.
 * Dipakai di TagFilter sidebar (Server Component fetch, lalu pass sebagai prop).
 */
export async function getTags(): Promise<ApiResponse<TagWithCount[]>> {
  return apiFetch<ApiResponse<TagWithCount[]>>('/tags', {
    cache: 'force-cache',
    next: { tags: ['tags'] },
  });
}

/**
 * Ambil ringkasan statistik arsip global (total artikel, jumlah per kategori,
 * tanggal pembaruan terakhir).
 *
 * Total dan per-kategori dihitung per translationGroupId oleh Server —
 * meta.total dari tiap request sudah mencerminkan jumlah grup, bukan record.
 * Karena satu grup tidak bisa masuk dua kategori sekaligus, jumlah bisa
 * dijumlahkan langsung untuk mendapat total grup.
 */
export async function getArchiveOverviewStats(): Promise<ArchiveOverviewStats> {
  const [devRes, creaRes, latestUpdatedRes] = await Promise.all([
    getPosts({ category: 'DEVELOPMENT', limit: 1 }),
    getPosts({ category: 'CREATIVITY', limit: 1 }),
    getPosts({ limit: 1, sortBy: 'updatedAt', sortOrder: 'desc' }),
  ]);

  const devCount = devRes.meta?.total ?? 0;
  const creaCount = creaRes.meta?.total ?? 0;
  const categoryCounts = [
    { id: 'development' as const, category: 'DEVELOPMENT' as const, count: devCount },
    { id: 'creativity' as const, category: 'CREATIVITY' as const, count: creaCount },
  ];

  const activeCategories = categoryCounts.filter((c) => c.count > 0).length;
  const latestItem = latestUpdatedRes.data?.[0];

  return {
    totalArticles: devCount + creaCount,
    categoriesCount: activeCategories,
    categoryCounts,
    lastUpdatedAt: latestItem
      ? latestItem.updatedAt ?? latestItem.publishedAt ?? latestItem.createdAt
      : null,
  };
}

/**
 * Bangun lookup map postId -> info series dari endpoint publik /series.
 * Tiap part dalam SeriesDetailItem sekarang membawa `translations[]`.
 */
export async function getPostSeriesMap(): Promise<Record<string, ArticleSeriesBadge>> {
  try {
    const seriesRes = await getSeries({ limit: 50 });
    const seriesList = seriesRes.data ?? [];
    if (seriesList.length === 0) return {};

    const details = await Promise.allSettled(
      seriesList.map((s) => getSeriesBySlug(s.slug)),
    );

    const map: Record<string, ArticleSeriesBadge> = {};
    details.forEach((result) => {
      if (result.status !== 'fulfilled' || !result.value.data) return;
      const detail = result.value.data;
      for (const part of detail.parts) {
        const badge: ArticleSeriesBadge = {
          title: detail.title,
          slug: detail.slug,
          order: part.order,
          totalParts: detail.totalParts,
        };
        // Index primary post
        if (part.post.id && !map[part.post.id]) {
          map[part.post.id] = badge;
        }
        // Index semua varian bahasa agar lookup berhasil dari slug mana pun
        for (const variant of part.translations ?? []) {
          if (variant.id && !map[variant.id]) {
            map[variant.id] = badge;
          }
        }
      }
    });

    return map;
  } catch {
    return {};
  }
}
