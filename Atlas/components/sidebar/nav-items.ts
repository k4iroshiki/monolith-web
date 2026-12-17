import {
  LayoutDashboard,
  FileText,
  BookOpen,
  FolderOpen,
  Mail,
  Bug,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badgeKey?: 'contacts' | 'reports';
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/articles', label: 'Articles', icon: FileText },
  { href: '/series', label: 'Series', icon: BookOpen },
  { href: '/projects', label: 'Projects', icon: FolderOpen },
  { href: '/contacts', label: 'Contacts', icon: Mail, badgeKey: 'contacts' },
  { href: '/reports', label: 'Reports', icon: Bug, badgeKey: 'reports' },
];

/** Badge hanya tampil untuk angka nyata; null berarti sembunyikan. */
export function sidebarBadgeCount(count: number | null | undefined): number | null {
  if (typeof count !== 'number' || Number.isNaN(count) || count <= 0) return null;
  return Math.min(count, 99);
}
