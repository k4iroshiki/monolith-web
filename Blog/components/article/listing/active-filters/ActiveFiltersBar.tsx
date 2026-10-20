'use client';

// =============================================================================
// ActiveFiltersBar — menampilkan chip filter aktif + tombol Clear all
// =============================================================================
// Membaca state filter dari URL search params dan menampilkan chip untuk
// tiap filter yang aktif (category, tags, search). Klik chip hapus filter
// tersebut dari URL; "Clear all" reset semua filter ke /articles.
//
// Dipasang di main column (atas article list), bukan di sidebar — agar
// user langsung lihat filter aktif saat scroll hasil.
//
// Single source of truth: URL search params (sama seperti FilterSidebar).
// Tidak ada state lokal — semua perubahan tulis ke URL via router.push.

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { ActiveFilters } from '../active-filters/ActiveFilters';
import type { TagWithCount } from '@/types/post';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ActiveFiltersBarProps {
  /** Tags tersedia — dipakai untuk cari label dari tag slug di URL. */
  tags: TagWithCount[];
}

interface ActiveFilter {
  id: string;
  label: string;
  type: 'category' | 'tag' | 'search';
}

// ── Label helpers ────────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  development: 'Development',
  creativity: 'Creativity',
};

// ── Component ─────────────────────────────────────────────────────────────────

export function ActiveFiltersBar({ tags }: ActiveFiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ── Build active filter list dari URL ───────────────────────────────────────
  const filters = useMemo<ActiveFilter[]>(() => {
    const result: ActiveFilter[] = [];

    // Category
    const category = searchParams.get('category');
    if (category) {
      result.push({
        id: `category:${category}`,
        label: CATEGORY_LABELS[category] ?? category,
        type: 'category',
      });
    }

    // Tags
    const tagSlugs = searchParams.get('tags')?.split(',').filter(Boolean) ?? [];
    for (const slug of tagSlugs) {
      const tag = tags.find((t) => t.slug === slug);
      result.push({
        id: `tag:${slug}`,
        label: `#${tag?.label ?? slug}`,
        type: 'tag',
      });
    }

    // Search
    const search = searchParams.get('search');
    if (search) {
      result.push({
        id: `search:${search}`,
        label: `"${search}"`,
        type: 'search',
      });
    }

    return result;
  }, [searchParams, tags]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  // Remove satu filter berdasarkan id (format: "type:value")
  const handleRemove = useCallback(
    (id: string) => {
      const [type, ...rest] = id.split(':');
      const value = rest.join(':');
      const params = new URLSearchParams(searchParams.toString());

      if (type === 'category') {
        params.delete('category');
      } else if (type === 'tag') {
        const current = params.get('tags')?.split(',').filter(Boolean) ?? [];
        const next = current.filter((t) => t !== value);
        if (next.length) {
          params.set('tags', next.join(','));
        } else {
          params.delete('tags');
        }
      } else if (type === 'search') {
        params.delete('search');
      }

      // Reset page saat filter berubah
      params.delete('page');

      const qs = params.toString();
      router.push(qs ? `/articles?${qs}` : '/articles', { scroll: false });
    },
    [router, searchParams],
  );

  // Clear semua filter
  const handleClearAll = useCallback(() => {
    router.push('/articles', { scroll: false });
  }, [router]);

  // ── Render ──────────────────────────────────────────────────────────────────
  // ActiveFilters return null kalau filters.length === 0 — tidak perlu
  // conditional wrapper di sini.
  return (
    <ActiveFilters
      filters={filters}
      onRemove={handleRemove}
      onClearAll={handleClearAll}
    />
  );
}
