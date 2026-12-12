// =============================================================================
// KairoshiPortfolio Admin — Stats API
// =============================================================================
// Aggregate stats dari semua resource untuk DashboardGrid.

import { apiFetch } from './client';

export interface DashboardStats {
  posts: {
    total: number;
    byStatus: Record<string, number>;
    byCategory: Record<string, number>;
  };
  projects: {
    total: number;
    byStatus: Record<string, number>;
  };
  contacts: {
    total: number;
    unread: number;
  };
  reports: {
    total: number;
    pending: number;
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [postsRes, projectsRes, contactsRes, reportsRes] = await Promise.allSettled([
    apiFetch<{ data: { total: number; byStatus: Record<string, number>; byCategory: Record<string, number> } }>('/posts/admin/stats'),
    apiFetch<{ data: { total: number; byStatus: Record<string, number> } }>('/projects/stats'),
    apiFetch<{ data: { total: number; byStatus: { unread: number } } }>('/contacts/stats'),
    apiFetch<{ data: { total: number; byStatus: { pending: number } } }>('/reports/stats'),
  ]);

  return {
    posts: postsRes.status === 'fulfilled'
      ? postsRes.value.data
      : { total: 0, byStatus: {}, byCategory: {} },
    projects: projectsRes.status === 'fulfilled'
      ? projectsRes.value.data
      : { total: 0, byStatus: {} },
    contacts: contactsRes.status === 'fulfilled'
      ? { total: contactsRes.value.data.total, unread: contactsRes.value.data.byStatus?.unread ?? 0 }
      : { total: 0, unread: 0 },
    reports: reportsRes.status === 'fulfilled'
      ? { total: reportsRes.value.data.total, pending: reportsRes.value.data.byStatus?.pending ?? 0 }
      : { total: 0, pending: 0 },
  };
}
