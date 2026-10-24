"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { logoutAction } from '@/lib/actions';
import styles from './TopNav.module.css';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/projects',  label: 'Projects' },
  { href: '/articles',  label: 'Articles' },
  { href: '/series',    label: 'Series' },
  { href: '/contacts',  label: 'Contacts' },
  { href: '/reports',   label: 'Reports' },
];

interface TopNavProps {
  email: string;
  role: string;
}

export function TopNav({ email, role }: TopNavProps) {
  const pathname = usePathname() ?? '';

  // Inisial dari email session — e.g. "azleonidn@gmail.com" → "A"
  const initial = email ? email[0].toUpperCase() : 'A';

  return (
    <nav className={`${styles.navbar} bg-base/80`} aria-label="Main navigation">
      {/* Left: Logo */}
      <Link href="/dashboard" className={styles.logoArea}>
        <div className={styles.logoIcon}>
          <span className={`${styles.logoLetter} font-zzz`}>K</span>
        </div>
        <span className={`${styles.logoText} font-zzz`}>Kairoshi</span>
      </Link>

      {/* Center: Nav Links */}
      <div className={styles.navLinks}>
        <div className={`${styles.navContainer} bg-surface`}>
          {NAV_ITEMS.map((item) => {
            // Cocokkan segmen penuh, supaya "/articles-draft" tidak ikut aktif
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''} font-zzz`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Right: User info + Logout */}
      <div className={styles.actionArea}>
        <div className={styles.userInfo}>
          <div className={styles.avatar} aria-hidden="true">
            <div className={styles.avatarInner}>{initial}</div>
          </div>
          <div className={styles.userText}>
            <span className={`${styles.userEmail} font-mono`} title={email}>
              {email || 'Admin'}
            </span>
            <span className={`${styles.userRole} font-mono`}>{role}</span>
          </div>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className={styles.logoutButton}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
            <span className={styles.logoutLabel}>Sign out</span>
          </button>
        </form>
      </div>
    </nav>
  );
}