import type { LenisOptions } from "lenis";

/**
 * Konfigurasi default Lenis smooth scroll.
 * Dipakai oleh LenisProvider di components/providers/LenisProvider.tsx
 */
export const lenisConfig: LenisOptions = {
  duration: 1.2,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
  infinite: false,
};

/**
 * Konfigurasi Lenis yang lebih snappy untuk halaman dengan banyak animasi.
 */
export const lenisSnappyConfig: LenisOptions = {
  ...lenisConfig,
  duration: 0.8,
  wheelMultiplier: 1.2,
};
