"use client";

import { useEffect, useRef } from "react";

/**
 * Hook untuk deteksi klik di luar elemen.
 * Berguna untuk menutup dropdown, modal, dan panel saat klik di luar.
 *
 * @example
 * const ref = useClickOutside<HTMLDivElement>(() => setOpen(false))
 * return <div ref={ref}>...</div>
 */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  handler: () => void,
  enabled = true,
): React.RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const handleClick = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler();
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("touchstart", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("touchstart", handleClick);
    };
  }, [handler, enabled]);

  return ref;
}
