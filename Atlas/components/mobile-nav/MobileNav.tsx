'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { AtlasLogoIcon } from '@kairoshi/ui';
import { logoutAction } from '@/lib/actions';
import { NAV_ITEMS, sidebarBadgeCount } from '../sidebar/nav-items';
import styles from './MobileNav.module.css';

interface MobileNavProps {
  email: string;
  role: string;
  contactsUnread?: number | null;
  reportsPending?: number | null;
}

export function MobileNav({ email, role, contactsUnread, reportsPending }: MobileNavProps) {
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const drawer = drawerRef.current;
      if (!drawer) return;
      const focusables = drawer.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  function close(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }

  const badges: Record<'contacts' | 'reports', number | null> = {
    contacts: sidebarBadgeCount(contactsUnread),
    reports: sidebarBadgeCount(reportsPending),
  };

  return (
    <>
      <div className={styles.bar}>
        <Link href="/dashboard" className={styles.barLogo} aria-label="Atlas home">
          <AtlasLogoIcon className={styles.barLogoIcon} aria-hidden="true" />
        </Link>
        <button
          ref={triggerRef}
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls="atlas-mobile-nav"
          onClick={() => setOpen(true)}
        >
          <Menu size={16} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <div
          className={styles.overlay}
          onClick={() => close()}
          aria-hidden="true"
        />
      )}

      <div
        ref={drawerRef}
        id="atlas-mobile-nav"
        className={`${styles.drawer} ${open ? styles.drawerOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        hidden={!open}
      >
        <div className={styles.drawerHeader}>
          <Link href="/dashboard" className={styles.drawerLogo} aria-label="Atlas home" onClick={() => close(false)}>
            <AtlasLogoIcon className={styles.drawerLogoIcon} aria-hidden="true" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            className={styles.closeBtn}
            aria-label="Close menu"
            onClick={() => close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.drawerNav} aria-label="Sections">
          <ul className={styles.drawerList} role="list">
            {NAV_ITEMS.map(({ href, label, icon: Icon, badgeKey }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              const badge = badgeKey ? badges[badgeKey] : null;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`${styles.drawerItem} ${isActive ? styles.drawerItemActive : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => close(false)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span className={styles.drawerLabel}>{label}</span>
                    {badge !== null && (
                      <span className={styles.drawerBadge}>{badge}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.drawerFooter}>
          <div className={styles.drawerUser}>
            <span className={styles.drawerEmail}>{email || 'Admin'}</span>
            <span className={styles.drawerRole}>{role}</span>
          </div>
          <form action={logoutAction}>
            <button type="submit" className={styles.logoutBtn}>
              <LogOut size={14} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
