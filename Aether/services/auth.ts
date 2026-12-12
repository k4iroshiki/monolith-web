import api from "@/lib/axios";
import type { LoginCredentials, AuthResponse, User, ApiResponse } from "@/types";

export const authService = {
  /** Login admin */
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<ApiResponse<AuthResponse>>(
      "/auth/login",
      credentials,
    );
    return data.data;
  },

  /** Logout — hapus session/cookie */
  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },

  /** Refresh access token */
  refresh: async (): Promise<{ accessToken: string }> => {
    const { data } = await api.post<ApiResponse<{ accessToken: string }>>(
      "/auth/refresh",
    );
    return data.data;
  },

  /** Ambil profil user yang sedang login */
  getProfile: async (): Promise<User> => {
    const { data } = await api.get<ApiResponse<User>>("/auth/profile");
    return data.data;
  },
};
