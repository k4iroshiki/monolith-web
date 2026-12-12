import { QueryClient } from "@tanstack/react-query";

/**
 * Factory function untuk membuat QueryClient baru.
 * Dipanggil di QueryProvider agar tiap request SSR punya instance terpisah.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data dianggap fresh selama 60 detik
        staleTime: 60 * 1000,
        // Retry 1x saat error (bukan 3x default)
        retry: 1,
        // Jangan refetch saat window refocus di production
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

// Singleton untuk browser (client-side)
let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    // Server: selalu buat instance baru
    return makeQueryClient();
  }

  // Browser: pakai singleton yang sama
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}
