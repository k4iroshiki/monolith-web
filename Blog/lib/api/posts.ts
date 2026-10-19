// =============================================================================
// KairoshiPortfolio Blog — Posts & Tags API
// =============================================================================
// Fungsi-fungsi ini dipakai di Server Components (fetch langsung saat render).
// Cache strategy: force-cache + tags → on-demand revalidation via /api/revalidate.
// Untuk client-side filtering, pakai hooks/use-posts.ts.

import { apiFetch } from './client';
import type {
  ApiResponse,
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
 * Dipakai di generateStaticParams() Next.js.
 */
export async function getAllPostSlugs(): Promise<string[]> {
  try {
    const res = await getPosts({ limit: 100 });
    return res.data.map((post) => post.slug);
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
