import { create } from "zustand";

type PanelIntent = "development" | "design" | "reports";

interface ActivePanel {
  id: string;
  intent: PanelIntent;
}

interface PanelState {
  activePanel: ActivePanel | null;
  isOpen: boolean;
  isLoading: boolean;

  /** Buka detail panel untuk item tertentu */
  openPanel: (id: string, intent: PanelIntent) => void;
  /** Tutup detail panel */
  closePanel: () => void;
  /** Set loading state panel (saat fetch detail) */
  setPanelLoading: (loading: boolean) => void;
  /** Switch ke item lain dalam panel yang sama (exit → enter) */
  switchPanel: (id: string, intent: PanelIntent) => void;
}

/**
 * Store untuk Detail Panel (split view) di halaman Projects.
 * Lihat DESIGN-SYSTEM.md §5 untuk spesifikasi layout.
 *
 * State machine: IDLE → OPEN/LOADING → OPEN/RESOLVED → CLOSED
 */
export const usePanelStore = create<PanelState>()((set, get) => ({
  activePanel: null,
  isOpen: false,
  isLoading: false,

  openPanel: (id, intent) => {
    set({ activePanel: { id, intent }, isOpen: true, isLoading: true });
  },

  closePanel: () => {
    set({ isOpen: false, isLoading: false });
    // Delay reset activePanel agar animasi exit selesai dulu
    setTimeout(() => {
      if (!get().isOpen) {
        set({ activePanel: null });
      }
    }, 200); // sesuai exit duration DESIGN-SYSTEM.md §3.1
  },

  setPanelLoading: (loading) => {
    set({ isLoading: loading });
  },

  switchPanel: (id, intent) => {
    // Exit current → brief loading → enter new
    set({ isLoading: true });
    setTimeout(() => {
      set({ activePanel: { id, intent }, isLoading: false });
    }, 180); // exit duration
  },
}));
