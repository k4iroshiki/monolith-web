import { Bell, Settings, Search, LogOut } from 'lucide-react';
import Link from 'next/link';
import styles from './TopNav.module.css';
import { logoutAction } from '@/lib/actions';

export function TopNav() {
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
          <Link href="/" className={`${styles.navItem} ${styles.navItemActive} font-zzz`}>Dashboard</Link>
          <Link href="/projects" className={`${styles.navItem} text-warm-silver font-body text-sm font-medium`}>Projects</Link>
          <Link href="/articles" className={`${styles.navItem} text-warm-silver font-body text-sm font-medium`}>Articles</Link>
        </div>
      </div>

      {/* Right: Actions */}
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

        {/* Logout */}
        <form action={logoutAction}>
          <button
            type="submit"
            className={styles.logoutButton}
            title="Sign out"
          >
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
