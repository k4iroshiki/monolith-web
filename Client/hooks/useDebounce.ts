"use client";

import { useEffect, useState } from "react";

/**
 * Hook untuk debounce nilai — menunda update sampai delay selesai.
 * Berguna untuk search input, resize handler, dll.
 *
 * @example
 * const debouncedSearch = useDebounce(searchQuery, 300)
 * // debouncedSearch baru update 300ms setelah searchQuery berhenti berubah
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
