import api from "@/lib/axios";
import type { ContactFormData, Contact, ApiResponse } from "@/types";

export const contactService = {
  /** Kirim pesan kontak */
  send: async (payload: ContactFormData): Promise<Contact> => {
    const { data } = await api.post<ApiResponse<Contact>>(
      "/contact",
      payload,
    );
    return data.data;
  },
};
