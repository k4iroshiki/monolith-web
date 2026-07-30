"use client";

import { useEffect, useRef, useState } from "react";

type ScrollDirection = "up" | "down" | "idle";

interface UseScrollDirectionOptions {
  /** Threshold scroll (px) sebelum direction berubah */
  threshold?: number;
}

/**
 * Hook untuk deteksi arah scroll.
 * Dipakai Navbar untuk hide/show sesuai DESIGN-SYSTEM.md §7.2.
 *
 * @example
 * const { direction, isAtTop, scrollY } = useScrollDirection()
 */
export function useScrollDirection(
  options: UseScrollDirectionOptions = {},
): {
  direction: ScrollDirection;
  isAtTop: boolean;
  scrollY: number;
} {
  const { threshold = 10 } = options;
  const [direction, setDirection] = useState<ScrollDirection>("idle");
  const [scrollY, setScrollY] = useState(0);
  const [isAtTop, setIsAtTop] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      const diff = current - lastScrollY.current;

      setScrollY(current);
      setIsAtTop(current < threshold);

      if (Math.abs(diff) < threshold) return;

      setDirection(diff > 0 ? "down" : "up");
      lastScrollY.current = current;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return { direction, isAtTop, scrollY };
}
