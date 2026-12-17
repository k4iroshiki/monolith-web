// =============================================================================
// KairoshiPortfolio Admin — Stats API
// =============================================================================
// Statistik agregat untuk dashboard dan badge sidebar. Tiap sumber punya hasil
// null sendiri agar satu endpoint gagal tidak merusak kartu/komponen lain.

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

export interface DashboardStatsDetailed {
  posts: DashboardStats['posts'] | null;
  projects: DashboardStats['projects'] | null;
  contacts: DashboardStats['contacts'] | null;
  reports: DashboardStats['reports'] | null;
}

export interface SidebarCounts {
  contactsUnread: number | null;
  reportsPending: number | null;
}

/** Ambil statistik per sumber; sumber yang gagal bernilai null. */
export async function getDashboardStatsDetailed(): Promise<DashboardStatsDetailed> {
  const [postsRes, projectsRes, contactsRes, reportsRes] = await Promise.allSettled([
    apiFetch<{ data: { total: number; byStatus: Record<string, number>; byCategory: Record<string, number> } }>('/posts/admin/stats'),
    apiFetch<{ data: { total: number; byStatus: Record<string, number> } }>('/projects/stats'),
    apiFetch<{ data: { total: number; byStatus: { unread?: number } } }>('/contacts/stats'),
    apiFetch<{ data: { total: number; byStatus: { pending?: number } } }>('/reports/stats'),
  ]);

  const posts = postsRes.status === 'fulfilled' ? postsRes.value.data : null;
  const projects = projectsRes.status === 'fulfilled' ? projectsRes.value.data : null;
  const contacts = contactsRes.status === 'fulfilled' ? contactsRes.value.data : null;
  const reports = reportsRes.status === 'fulfilled' ? reportsRes.value.data : null;

  return {
    posts: posts
      ? { total: posts.total, byStatus: posts.byStatus ?? {}, byCategory: posts.byCategory ?? {} }
      : null,
    projects: projects ? { total: projects.total, byStatus: projects.byStatus ?? {} } : null,
    contacts: contacts
      ? { total: contacts.total, unread: contacts.byStatus?.unread ?? 0 }
      : null,
    reports: reports
      ? { total: reports.total, pending: reports.byStatus?.pending ?? 0 }
      : null,
  };
}

/** Versi flat untuk konsumsi lama; sumber gagal diisi nol. */
export async function getDashboardStats(): Promise<DashboardStats> {
  const detailed = await getDashboardStatsDetailed();
  return {
    posts: detailed.posts ?? { total: 0, byStatus: {}, byCategory: {} },
    projects: detailed.projects ?? { total: 0, byStatus: {} },
    contacts: detailed.contacts ?? { total: 0, unread: 0 },
    reports: detailed.reports ?? { total: 0, pending: 0 },
  };
}

/** Hitungan badge sidebar; null berarti sembunyikan badge, bukan nol palsu. */
export async function getSidebarCounts(): Promise<SidebarCounts> {
  const [contactsRes, reportsRes] = await Promise.allSettled([
    apiFetch<{ data: { byStatus: { unread?: number } } }>('/contacts/stats'),
    apiFetch<{ data: { byStatus: { pending?: number } } }>('/reports/stats'),
  ]);

  return {
    contactsUnread:
      contactsRes.status === 'fulfilled' ? contactsRes.value.data.byStatus?.unread ?? 0 : null,
    reportsPending:
      reportsRes.status === 'fulfilled' ? reportsRes.value.data.byStatus?.pending ?? 0 : null,
  };
}
