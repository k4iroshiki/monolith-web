"use client";

import { useEffect, useState } from "react";
import { BREAKPOINTS } from "@/constants";

/**
 * Hook untuk deteksi media query.
 *
 * @example
 * const isMobile = useMediaQuery("(max-width: 768px)")
 * const isDesktop = useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`)
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** Shorthand hooks untuk breakpoints standar */
export const useIsMobile = () =>
  useMediaQuery(`(max-width: ${BREAKPOINTS.md - 1}px)`);

export const useIsTablet = () =>
  useMediaQuery(
    `(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`,
  );

export const useIsDesktop = () =>
  useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`);
