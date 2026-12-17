"use client";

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
} from 'lucide-react';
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

  return (
    <aside className={styles.sidebar} aria-label="Main navigation">
      {/* Logo */}
      <Link href="/dashboard" className={styles.logo} aria-label="Kairoshi Admin home">
        <span className={styles.logoMark} aria-hidden="true">K</span>
        <span className={styles.logoLabel}>Kairoshi</span>
      </Link>

      {/* Nav */}
      <nav className={styles.nav} aria-label="Sections">
        <ul className={styles.navList} role="list">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                >
                  <Icon size={16} aria-hidden="true" className={styles.navIcon} />
                  <span className={styles.navLabel}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User + logout */}
      <div className={styles.footer}>
        <div className={styles.user}>
          <div className={styles.avatar} aria-hidden="true">
            {initial}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userEmail} title={email}>
              {email || 'Admin'}
            </span>
            <span className={styles.userRole}>{role}</span>
          </div>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className={styles.logoutBtn}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={14} aria-hidden="true" />
            <span className={styles.logoutLabel}>Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
