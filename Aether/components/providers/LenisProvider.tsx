"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { lenisConfig } from "@/lib/lenis";

interface LenisProviderProps {
  children: React.ReactNode;
}

/**
 * LenisProvider mengaktifkan smooth scrolling global via Lenis.
 * Terintegrasi dengan requestAnimationFrame untuk performa optimal.
 *
 * Lenis instance disimpan di window.__lenis__ agar bisa diakses
 * dari mana saja (misal: scroll-to-section dari Navbar).
 */
export function LenisProvider({ children }: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const lenis = new Lenis(lenisConfig);
    lenisRef.current = lenis;

    // Expose ke window untuk akses global (scroll-to)
    (window as Window & { __lenis__?: Lenis }).__lenis__ = lenis;

    function raf(time: number) {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    }

    rafRef.current = requestAnimationFrame(raf);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}

/**
 * Scroll ke elemen atau posisi tertentu via Lenis.
 * Aman dipanggil dari mana saja (termasuk event handler).
 */
export function scrollTo(
  target: string | number | HTMLElement,
  options?: { offset?: number; duration?: number },
) {
  const lenis = (window as Window & { __lenis__?: Lenis }).__lenis__;
  if (!lenis) return;
  lenis.scrollTo(target, {
    offset: options?.offset ?? 0,
    duration: options?.duration ?? 1.2,
  });
}
