// =============================================================================
// KairoshiPortfolio Admin — Contacts API
// =============================================================================

import { apiFetch } from './client';

export type ContactStatus = 'UNREAD' | 'READ' | 'REPLIED' | 'ARCHIVED';

export interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  ipAddress: string | null;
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

export async function getContacts(query: {
  page?: number;
  limit?: number;
  status?: ContactStatus;
} = {}): Promise<PaginatedResponse<Contact>> {
  return apiFetch('/contact', {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.status && { status: query.status }),
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
  });
}

export async function updateContactStatus(
  id: string,
  status: ContactStatus,
): Promise<ApiResponse<Contact>> {
  return apiFetch(`/contact/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteContact(id: string): Promise<ApiResponse<null>> {
  return apiFetch(`/contact/${id}`, { method: 'DELETE' });
}
