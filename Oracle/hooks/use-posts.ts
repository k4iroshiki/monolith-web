'use client';

// =============================================================================
// KairoshiPortfolio Blog — usePosts Hook
// =============================================================================
// Hook ini dipakai oleh filter sidebar (Client Component) untuk melakukan
// re-fetch saat user mengubah filter kategori, tag, atau search.
// Halaman utama (/articles) tetap Server Component — hook ini hanya
// dipakai di komponen filter yang butuh interaktivitas client-side.

import { useState, useEffect, useCallback } from 'react';
import type { PostQuery, PostSummary, PaginationMeta } from '@/types/post';

interface UsePostsResult {
  posts: PostSummary[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  refetch: (query: PostQuery) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';

function buildQueryString(query: PostQuery): string {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.category) params.set('category', query.category);
  if (query.tags?.length) params.set('tags', query.tags.join(','));
  if (query.featured !== undefined) params.set('featured', String(query.featured));
  params.set('sortBy', query.sortBy ?? 'publishedAt');
  params.set('sortOrder', query.sortOrder ?? 'desc');
  return params.toString();
}

export function usePosts(initialQuery: PostQuery = {}): UsePostsResult {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async (query: PostQuery) => {
    setIsLoading(true);
    setError(null);

    try {
      const qs = buildQueryString(query);
      const res = await fetch(`${API_URL}/posts?${qs}`);

      if (!res.ok) throw new Error(`Failed to fetch posts: ${res.status}`);

      const json = await res.json();
      setPosts(json.data ?? []);
      setMeta(json.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { posts, meta, isLoading, error, refetch: fetchPosts };
}
