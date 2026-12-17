"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  FolderOpen,
  Mail,
  Bug,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { AtlasLogoFull, AtlasLogoIcon, SidebarTooltip } from '@kairoshi/ui';
import { logoutAction } from '@/lib/actions';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/articles',  label: 'Articles',   icon: FileText },
  { href: '/series',    label: 'Series',     icon: BookOpen },
  { href: '/projects',  label: 'Projects',   icon: FolderOpen },
  { href: '/contacts',  label: 'Contacts',   icon: Mail },
  { href: '/reports',   label: 'Reports',    icon: Bug },
];

interface SidebarProps {
  email: string;
  role: string;
}

export function Sidebar({ email, role }: SidebarProps) {
  const pathname = usePathname() ?? '';
  const initial = email ? email[0].toUpperCase() : 'A';
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <Link
        href="/dashboard"
        className={styles.logo}
        aria-label="Atlas home"
      >
        {collapsed ? (
          <AtlasLogoIcon className={styles.logoIcon} aria-label="Atlas" />
        ) : (
          <AtlasLogoFull className={styles.logoFull} aria-label="Atlas" />
        )}
      </Link>

      {/* Nav */}
      <nav className={styles.nav} aria-label="Sections">
        <ul className={styles.navList} role="list">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <SidebarTooltip label={label} disabled={!collapsed}>
                  <Link
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={collapsed ? label : undefined}
                    className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                  >
                    <Icon size={16} aria-hidden="true" className={styles.navIcon} />
                    {!collapsed && <span className={styles.navLabel}>{label}</span>}
                  </Link>
                </SidebarTooltip>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Toggle collapse */}
      <div className={styles.collapseRow}>
        <SidebarTooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} disabled={!collapsed}>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={styles.collapseBtn}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={14} aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose size={14} aria-hidden="true" />
                <span className={styles.collapseBtnLabel}>Collapse</span>
              </>
            )}
          </button>
        </SidebarTooltip>
      </div>

      {/* User + logout */}
      <div className={styles.footer}>
        <div className={styles.user}>
          <SidebarTooltip label={email || 'Admin'} disabled={!collapsed}>
            <div className={styles.avatar} aria-hidden="true">
              {initial}
            </div>
          </SidebarTooltip>
          {!collapsed && (
            <div className={styles.userInfo}>
              <span className={styles.userEmail} title={email}>
                {email || 'Admin'}
              </span>
              <span className={styles.userRole}>{role}</span>
            </div>
          )}
        </div>

        <form action={logoutAction}>
          <SidebarTooltip label="Sign out" disabled={!collapsed}>
            <button
              type="submit"
              className={styles.logoutBtn}
              aria-label="Sign out"
            >
              <LogOut size={14} aria-hidden="true" />
              {!collapsed && <span className={styles.logoutLabel}>Sign out</span>}
            </button>
          </SidebarTooltip>
        </form>
      </div>
    </aside>
  );
}
