// =============================================================================
// KairoshiPortfolio Admin — Projects API
// =============================================================================

import { apiFetch } from './client';

export type ProjectStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnail: string | null;
  techStack: string[];
  featured: boolean;
  order: number;
  status: ProjectStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export async function getProjectsAdmin(query: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProjectStatus;
} = {}): Promise<PaginatedResponse<ProjectSummary>> {
  return apiFetch('/projects/admin/list', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search && { search: query.search }),
      ...(query.status && { status: query.status }),
      sortBy: 'order',
      sortOrder: 'asc',
    },
  });
}

export async function deleteProject(id: string): Promise<ApiResponse<null>> {
  return apiFetch(`/projects/admin/${id}`, { method: 'DELETE' });
}

export async function toggleFeatured(id: string): Promise<ApiResponse<ProjectSummary>> {
  return apiFetch(`/projects/admin/${id}/toggle-featured`, { method: 'PATCH' });
}
