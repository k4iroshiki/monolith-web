"use client";

import { QueryProvider } from "./QueryProvider";
import { ThemeProvider } from "./ThemeProvider";
import { LenisProvider } from "./LenisProvider";

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Composite provider — menggabungkan semua providers dalam urutan yang benar.
 * Dipakai di root layout.tsx.
 *
 * Urutan: ThemeProvider (luar) → QueryProvider → LenisProvider (dalam)
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <LenisProvider>{children}</LenisProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

export { QueryProvider } from "./QueryProvider";
export { ThemeProvider } from "./ThemeProvider";
export { LenisProvider, scrollTo } from "./LenisProvider";
