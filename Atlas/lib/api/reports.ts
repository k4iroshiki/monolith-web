// =============================================================================
// KairoshiPortfolio Admin — Reports API
// =============================================================================

import { apiFetch } from './client';

export type ReportStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'DISMISSED';
export type ReportType = 'BUG' | 'CONTENT' | 'SPAM' | 'OTHER';

export interface Report {
  id: string;
  type: ReportType;
  description: string;
  url: string | null;
  status: ReportStatus;
  ipAddress: string | null;
  resolvedAt: string | null;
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

export async function getReports(query: {
  page?: number;
  limit?: number;
  status?: ReportStatus;
  type?: ReportType;
} = {}): Promise<PaginatedResponse<Report>> {
  return apiFetch('/reports', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.status && { status: query.status }),
      ...(query.type && { type: query.type }),
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
  });
}

export async function resolveReport(id: string): Promise<ApiResponse<Report>> {
  return apiFetch(`/reports/${id}/resolve`, { method: 'PATCH' });
}

export async function deleteReport(id: string): Promise<ApiResponse<null>> {
  return apiFetch(`/reports/${id}`, { method: 'DELETE' });
}
