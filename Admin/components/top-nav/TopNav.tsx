"use client";

import { useState } from 'react';
import { Bell, Settings, Search, LogOut, Code2, Palette, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './TopNav.module.css';
import { logoutAction } from '@/lib/actions';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/projects', label: 'Projects' },
  { href: '/articles', label: 'Articles' },
];

const PROJECT_DROPDOWN_ITEMS = [
  {
    href: '/projects?category=development',
    icon: Code2,
    title: 'Development',
    desc: 'All project development, WIP and live demo website / App',
  },
  {
    href: '/projects?category=creativity',
    icon: Palette,
    title: 'Creativity',
    desc: 'All project development, WIP and live demo website / App',
  },
];

export function TopNav() {
  const pathname = usePathname();
  const [isProjectsHovered, setIsProjectsHovered] = useState(false);

  return (
    <nav className={`${styles.navbar} bg-base/80`}>
      {/* Left: Logo */}
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>
          <span className="font-zzz text-xl" style={{ color: 'var(--color-prima)' }}>K</span>
        </div>
        <span className="font-zzz text-white text-xl tracking-wide">Kairoshi</span>
      </div>

      {/* Center: Nav Links */}
      <div className={styles.navLinks}>
        <div className={`${styles.navContainer} bg-surface`}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const isProjects = item.href === '/projects';

            return (
              <div
                key={item.href}
                className={styles.navItemWrapper}
                onMouseEnter={() => isProjects && setIsProjectsHovered(true)}
                onMouseLeave={() => isProjects && setIsProjectsHovered(false)}
              >
                <Link
                  href={item.href}
                  className={`${styles.navItem} ${isActive ? styles.navItemActive : ''} font-zzz`}
                >
                  {item.label}
                </Link>

                {isProjects && (
                  <div className={`${styles.dropdown} ${isProjectsHovered ? styles.dropdownOpen : ''}`}>
                    {PROJECT_DROPDOWN_ITEMS.map((dropItem) => {
                      const Icon = dropItem.icon;
                      return (
                        <Link key={dropItem.href} href={dropItem.href} className={styles.dropdownItem}>
                          <div className={styles.dropdownItemIcon}>
                            <Icon size={18} />
                          </div>
                          <div className={styles.dropdownItemText}>
                            <span className={`${styles.dropdownItemTitle} font-body font-semibold`}>
                              {dropItem.title}
                            </span>
                            <span className={`${styles.dropdownItemDesc} font-body`}>
                              {dropItem.desc}
                            </span>
                          </div>
                        </Link>
                      );
                    })}

                    <Link href="/projects" className={`${styles.dropdownFooter} font-body font-medium`}>
                      View all project
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Actions — tidak berubah */}
      <div className={`${styles.actionArea} text-warm-silver/70`}>
        <div className={`${styles.searchBox} bg-surface`}>
          <Search size={16} className="text-warm-silver/50" />
          <input
            type="text"
            placeholder="Search..."
            className={`${styles.searchInput} text-warm-silver font-mono text-sm`}
          />
        </div>
        <button className={styles.iconButton} title="Settings"><Settings size={20} /></button>
        <button className={styles.iconButton} title="Notifications">
          <Bell size={20} />
          <span className={`${styles.alertDot} bg-badge-alert`}></span>
        </button>

        <form action={logoutAction}>
          <button type="submit" className={styles.logoutButton} title="Sign out">
            <LogOut size={16} />
            <span className={styles.logoutLabel}>Sign out</span>
          </button>
        </form>

        <div className={styles.avatar}>
          <div className={styles.avatarInner}>KR</div>
        </div>
      </div>
    </nav>
  );
}