import { create } from "zustand";

interface LoadingState {
  isLoading: boolean;
  loadingText: string;

  /** Set loading state global (page transition, initial load) */
  setLoading: (loading: boolean, text?: string) => void;
  /** Start loading dengan teks opsional */
  startLoading: (text?: string) => void;
  /** Stop loading */
  stopLoading: () => void;
}

/**
 * Store untuk global loading state.
 * Dipakai untuk page transition dan initial data fetch.
 * Teks default mengikuti bahasa sistem terminal Kairoshi.
 */
export const useLoadingStore = create<LoadingState>()((set) => ({
  isLoading: false,
  loadingText: "Loading...",

  setLoading: (loading, text) =>
    set({
      isLoading: loading,
      loadingText: text ?? "Loading...",
    }),

  startLoading: (text) =>
    set({
      isLoading: true,
      loadingText: text ?? "Loading...",
    }),

  stopLoading: () =>
    set({
      isLoading: false,
      loadingText: "Loading...",
    }),
}));
