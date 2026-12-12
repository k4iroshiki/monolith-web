'use client';

import { useEffect, useRef, useState } from 'react';
import type { TocItem } from '@/lib/extractHeadings';

interface UseActiveSectionOptions {
  navbarOffset?: number;    // default 96 (6rem = 96px)
  bottomThreshold?: number; // default 40 (%)
}

interface UseActiveSectionResult {
  activeId: string;
  progress: number; // 0–100
}

/**
 * Custom hook untuk scrollspy TOC.
 * - Deteksi heading aktif via IntersectionObserver
 * - Ketika tidak ada heading visible: pertahankan last known active
 * - Heading pertama aktif saat scroll di atas artikel
 * - progress: persentase scroll keseluruhan halaman (0–100)
 */
export function useActiveSection(
  items: TocItem[],
  options?: UseActiveSectionOptions,
): UseActiveSectionResult {
  const navbarOffset = options?.navbarOffset ?? 96;
  const bottomThreshold = options?.bottomThreshold ?? 40;

  const [activeId, setActiveId] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);

  // Ref untuk latestActiveId agar tidak ada stale closure di event listener
  const latestActiveIdRef = useRef<string>('');

  useEffect(() => {
    if (items.length === 0) return;

    // Inisialisasi: set heading pertama sebagai aktif bila scroll di paling atas
    const firstId = items[0].id;
    if (!latestActiveIdRef.current) {
      const firstEl = document.getElementById(firstId);
      if (firstEl) {
        const rect = firstEl.getBoundingClientRect();
        if (rect.top >= 0) {
          latestActiveIdRef.current = firstId;
          setActiveId(firstId);
        }
      }
    }

    // IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        // Filter entry yang sedang visible (intersecting)
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const topId = visible[0].target.id;
          latestActiveIdRef.current = topId;
          setActiveId(topId);
        }
        // Jika tidak ada yang visible: pertahankan last known active (tidak reset ke '')
      },
      {
        // rootMargin: kurangi area deteksi dari atas sebesar navbar height,
        // dan dari bawah sebesar bottomThreshold persen
        rootMargin: `-${navbarOffset}px 0px -${bottomThreshold}% 0px`,
        threshold: 0,
      },
    );

    // Observe semua heading elements
    const elements: Element[] = [];
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    });

    // Progress bar: track scroll position
    function handleScroll() {
      const scrollY = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;
      setProgress(pct);

      // Edge case: jika scroll position sangat dekat 0 → set heading pertama aktif
      if (scrollY < navbarOffset && items.length > 0) {
        const id = items[0].id;
        if (latestActiveIdRef.current !== id) {
          latestActiveIdRef.current = id;
          setActiveId(id);
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Hitung progress awal
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [items, navbarOffset, bottomThreshold]);

  return { activeId, progress };
}
