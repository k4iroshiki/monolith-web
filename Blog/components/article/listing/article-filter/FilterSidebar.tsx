'use client';

// =============================================================================
// FilterSidebar — Blog filter container (client-side, URL-driven)
// =============================================================================
// Komponen ini membaca state filter dari URL search params dan menulis
// perubahan kembali ke URL via router.push(). Page tetap Server Component:
// saat URL berubah, Next.js re-render server-side dengan searchParams baru,
// fetch di server, lalu pass data ke komponen.
//
// Menampilkan: SearchBox, CategoryFilter, TagFilter.
// Tidak menampilkan YearFilter — tidak ada backend support (PostQueryDto
// tidak punya param year, Prisma tidak punya field year terpisah).
//
// Komponen ini TIDAK mengatur state lokal filter — URL adalah single source
// of truth. Ini sengaja agar:
//   1. Bisa di-bookmark / di-share
//   2. Back/forward button browser tetap berfungsi
//   3. Server re-render mengikuti URL (SSR-friendly, SEO-friendly)

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchBox } from '../article-filter/SearchBox';
import { CategoryFilter } from '../article-filter/CategoryFilter';
import { TagFilter } from '../article-filter/TagFilter';
import type { TagWithCount } from '@/types/post';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface FilterSidebarProps {
  /** Tags tersedia (dari Server Component fetch /tags). */
  tags: TagWithCount[];
}

interface CategoryItem {
  id: string;
  label: string;
}

// Kategori hardcode — hanya 2 kategori di Blog (Development, Creativity).
// Tidak ada endpoint publik yang return daftar kategori dengan count,
// jadi hardcode list dan skip count (opsional sekarang).
const CATEGORIES: CategoryItem[] = [
  { id: 'development', label: 'Development' },
  { id: 'creativity', label: 'Creativity' },
];

// ── Component ─────────────────────────────────────────────────────────────────

export function FilterSidebar({ tags }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Local state untuk search input — supaya input responsif tanpa
  // trigger URL update (dan server fetch) tiap keystroke.
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  // Sync local search input kalau URL berubah dari luar (mis. Clear all)
  useEffect(() => {
    setSearchInput(searchParams.get('search') ?? '');
  }, [searchParams]);

  // ── URL update helper ─────────────────────────────────────────────────────
  // Build URLSearchParams baru dari state saat ini + perubahan,
  // lalu push ke router. Reset ke page=1 saat filter berubah.
  const updateUrl = useCallback(
    (changes: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      // Reset pagination saat filter berubah (kecuali perubahan adalah page itu sendiri)
      if (!('page' in changes)) {
        params.delete('page');
      }

      const qs = params.toString();
      router.push(qs ? `/articles?${qs}` : '/articles', { scroll: false });
    },
    [router, searchParams],
  );

  // ── Search handler dengan debounce ────────────────────────────────────────
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        updateUrl({ search: value || undefined });
      }, 400);
    },
    [updateUrl],
  );

  // Cleanup debounce timer saat unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ── Category handler ───────────────────────────────────────────────────────
  // Toggle: kalau kategori sama diklik lagi, deselect (semua kategori).
  const handleCategorySelect = useCallback(
    (id: string) => {
      const current = searchParams.get('category');
      updateUrl({ category: current === id ? undefined : id });
    },
    [searchParams, updateUrl],
  );

  // ── Tag handler ───────────────────────────────────────────────────────────
  // Tags disimpan sebagai comma-separated slugs di URL.
  // Toggle: tambah jika belum ada, hapus jika sudah ada.
  const handleTagToggle = useCallback(
    (tagSlug: string) => {
      const current = searchParams.get('tags');
      const currentTags = current ? current.split(',') : [];

      const nextTags = currentTags.includes(tagSlug)
        ? currentTags.filter((t) => t !== tagSlug)
        : [...currentTags, tagSlug];

      updateUrl({ tags: nextTags.length ? nextTags.join(',') : undefined });
    },
    [searchParams, updateUrl],
  );

  // ── Derived state ──────────────────────────────────────────────────────────
  const selectedCategory = searchParams.get('category') ?? undefined;
  const selectedTags = searchParams.get('tags')?.split(',').filter(Boolean) ?? [];

  // Map tags ke format yang dibutuhkan TagFilter
  const tagItems = tags.map((t) => ({ id: t.slug, label: t.label }));

  return (
    <>
      <SearchBox value={searchInput} onChange={handleSearchChange} />
      <CategoryFilter
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelect={handleCategorySelect}
      />
      <TagFilter
        tags={tagItems}
        selectedTags={selectedTags}
        onToggle={handleTagToggle}
      />
    </>
  );
}
