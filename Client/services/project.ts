import api from "@/lib/axios";
import type {
  Project,
  ProjectCard,
  ProjectCategory,
  Report,
  ReportCard,
  PaginatedResponse,
  ApiResponse,
} from "@/types";

// ── Projects (Development & Design) ──────────────────────────────────────────

export const projectService = {
  /** Ambil semua project dengan filter opsional */
  getAll: async (params?: {
    category?: ProjectCategory;
    featured?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<ProjectCard>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<ProjectCard>>>(
      "/projects",
      { params },
    );
    return data.data;
  },

  /** Ambil project featured untuk homepage */
  getFeatured: async (): Promise<ProjectCard[]> => {
    const { data } = await api.get<ApiResponse<ProjectCard[]>>(
      "/projects/featured",
    );
    return data.data;
  },

  /** Ambil detail project by slug */
  getBySlug: async (slug: string): Promise<Project> => {
    const { data } = await api.get<ApiResponse<Project>>(
      `/projects/${slug}`,
    );
    return data.data;
  },

  /** Increment view count */
  incrementView: async (slug: string): Promise<void> => {
    await api.post(`/projects/${slug}/view`);
  },
};

// ── Reports ───────────────────────────────────────────────────────────────────

export const reportService = {
  /** Ambil semua reports dengan paginasi */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: "RESOLVED" | "ONGOING";
    tag?: string;
  }): Promise<PaginatedResponse<ReportCard>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<ReportCard>>>(
      "/projects/reports",
      { params },
    );
    return data.data;
  },

  /** Ambil detail report by slug */
  getBySlug: async (slug: string): Promise<Report> => {
    const { data } = await api.get<ApiResponse<Report>>(
      `/projects/reports/${slug}`,
    );
    return data.data;
  },

  /** Increment view count */
  incrementView: async (slug: string): Promise<void> => {
    await api.post(`/projects/reports/${slug}/view`);
  },
};
