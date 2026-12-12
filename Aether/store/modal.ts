import { create } from "zustand";

type ModalId = string;

interface ModalState {
  openModals: Set<ModalId>;
  modalData: Record<ModalId, unknown>;

  /** Buka modal berdasarkan ID, opsional sertakan data */
  openModal: <T = unknown>(id: ModalId, data?: T) => void;
  /** Tutup modal berdasarkan ID */
  closeModal: (id: ModalId) => void;
  /** Tutup semua modal yang sedang terbuka */
  closeAll: () => void;
  /** Cek apakah modal dengan ID tertentu sedang terbuka */
  isOpen: (id: ModalId) => boolean;
  /** Ambil data yang dikirim saat membuka modal */
  getData: <T = unknown>(id: ModalId) => T | undefined;
}

/**
 * Store untuk manajemen modal global.
 * Mendukung multiple modal dengan ID unik dan data payload.
 *
 * @example
 * // Buka modal
 * const { openModal } = useModalStore()
 * openModal("project-detail", { projectId: "abc" })
 *
 * // Di dalam modal
 * const { isOpen, getData, closeModal } = useModalStore()
 * const data = getData<{ projectId: string }>("project-detail")
 */
export const useModalStore = create<ModalState>()((set, get) => ({
  openModals: new Set(),
  modalData: {},

  openModal: (id, data) => {
    set((state) => ({
      openModals: new Set([...state.openModals, id]),
      modalData: { ...state.modalData, [id]: data },
    }));
    // Cegah scroll saat modal terbuka
    document.body.style.overflow = "hidden";
  },

  closeModal: (id) => {
    set((state) => {
      const next = new Set(state.openModals);
      next.delete(id);
      const { [id]: _, ...restData } = state.modalData;
      // Restore scroll hanya jika semua modal sudah tutup
      if (next.size === 0) {
        document.body.style.overflow = "";
      }
      return { openModals: next, modalData: restData };
    });
  },

  closeAll: () => {
    document.body.style.overflow = "";
    set({ openModals: new Set(), modalData: {} });
  },

  isOpen: (id) => get().openModals.has(id),

  getData: <T>(id: ModalId) => get().modalData[id] as T | undefined,
}));
