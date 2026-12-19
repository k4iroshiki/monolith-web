'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { AtlasLogoFull, AtlasLogoIcon, SidebarTooltip } from '@kairoshi/ui';
import { DrawBorder } from '@/components/motion/DrawBorder';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { Reveal } from '@/components/motion/Reveal';
import { MOTION } from '@/components/motion/tokens';
import { logoutAction } from '@/lib/actions';
import { NAV_ITEMS, sidebarBadgeCount } from './nav-items';
import styles from './Sidebar.module.css';

const COLLAPSE_STORAGE_KEY = 'atlas.sidebar.collapsed';

interface SidebarProps {
  email: string;
  role: string;
  contactsUnread?: number | null;
  reportsPending?: number | null;
}

export function Sidebar({ email, role, contactsUnread, reportsPending }: SidebarProps) {
  const pathname = usePathname() ?? '';
  const initial = email ? email[0].toUpperCase() : 'A';
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1') setCollapsed(true);
    } catch {
      // localStorage bisa diblokir (private mode); biarkan default expanded.
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // preferensi tidak tersimpan, UI tetap berfungsi
      }
      return next;
    });
  }

  const badges: Record<'contacts' | 'reports', number | null> = {
    contacts: sidebarBadgeCount(contactsUnread),
    reports: sidebarBadgeCount(reportsPending),
  };

  return (
    <BentoSurface
      as="aside"
      variant="panel"
      spotlightSize={360}
      className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}
      aria-label="Main navigation"
    >
      <DrawBorder duration={0.4} delay={0} radius={2} />
      <Link href="/dashboard" className={styles.logo} aria-label="Atlas home">
        {collapsed ? (
          <AtlasLogoIcon className={styles.logoIcon} aria-hidden="true" />
        ) : (
          <AtlasLogoFull className={styles.logoFull} aria-hidden="true" />
        )}
      </Link>

      <nav className={styles.nav} aria-label="Sections">
        <ul className={styles.navList} role="list">
          {NAV_ITEMS.map(({ href, label, icon: Icon, badgeKey }, index) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            const badge = badgeKey ? badges[badgeKey] : null;
            return (
              <li key={href}>
                <Reveal delay={0.12 + index * MOTION.stagger.nav} y={6} duration={MOTION.duration.base}>
                  <SidebarTooltip label={badge ? `${label} (${badge})` : label} disabled={!collapsed}>
                    <Link
                      href={href}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={collapsed ? (badge ? `${label} (${badge})` : label) : undefined}
                      className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                    >
                      <Icon size={16} aria-hidden="true" className={styles.navIcon} />
                      {!collapsed && <span className={styles.navLabel}>{label}</span>}
                      {badge !== null && (
                        <span className={styles.navBadge}>{badge}</span>
                      )}
                    </Link>
                  </SidebarTooltip>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={styles.collapseRow}>
        <SidebarTooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} disabled={!collapsed}>
          <button
            type="button"
            onClick={toggleCollapsed}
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
            <button type="submit" className={styles.logoutBtn} aria-label="Sign out">
              <LogOut size={14} aria-hidden="true" />
              {!collapsed && <span className={styles.logoutLabel}>Sign out</span>}
            </button>
          </SidebarTooltip>
        </form>
      </div>
    </BentoSurface>
  );
}
