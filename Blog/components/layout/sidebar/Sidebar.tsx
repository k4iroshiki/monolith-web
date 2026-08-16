"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Search, ArrowUpRight, Rss } from 'lucide-react';
import styles from './Sidebar.module.css';

interface UpcomingArticle {
  title: string;
  expectedDate: string;
  imageUrl?: string;
}

interface LatestArticle {
  title: string;
  slug: string;
  status: 'RESOLVED' | 'ONGOING';
  publishedAt: string;
  imageUrl?: string;
}

interface SidebarProps {
  upcomingArticles?: UpcomingArticle[];
  latestArticles?: LatestArticle[];
}

const DEFAULT_UPCOMING: UpcomingArticle[] = [
  { title: 'Rebuilding the auth flow from scratch', expectedDate: 'Aug 22' },
  { title: 'What broke when we moved to Turbopack', expectedDate: 'Aug 28' },
];

const DEFAULT_LATEST: LatestArticle[] = [
  {
    title: 'Notes on structuring a monorepo UI package',
    slug: '/articles/monorepo-ui-package',
    status: 'RESOLVED',
    publishedAt: 'Aug 12',
  },
  {
    title: 'Why our dashboard skeleton mirrors the real layout',
    slug: '/articles/skeleton-loading-states',
    status: 'ONGOING',
    publishedAt: 'Aug 8',
  },
];

export function Sidebar({
  upcomingArticles = DEFAULT_UPCOMING,
  latestArticles = DEFAULT_LATEST,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const onClose = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Desktop trigger — spine tab, tampil ≥1024px */}
      <button
        type="button"
        className={styles.tab}
        onClick={() => setIsOpen(true)}
        aria-label="Show upcoming and latest articles"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span className={styles.tabTick} />
      </button>

      {/* Mobile trigger — floating button, tampil <1024px */}
      <button
        type="button"
        className={`${styles.mobileTrigger} ${isOpen ? styles.mobileTriggerHidden : ''}`}
        onClick={() => setIsOpen(true)}
        aria-label="Show upcoming and latest articles"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Rss size={20} />
        <span className={styles.mobileTriggerDot} aria-hidden="true" />
      </button>

      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Upcoming and latest articles"
        className={`${styles.panel} ${isOpen ? styles.panelOpen : ''}`}
      >
        <div className={styles.panelHeader}>
          <span className={`${styles.panelTitle} font-zzz`}>What&apos;s next</span>
          <button
            type="button"
            aria-label="Close panel"
            className={styles.closeButton}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.searchBox}>
          <Search size={15} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search articles..."
            className={`${styles.searchInput} font-mono`}
          />
        </div>

        <div className={styles.panelBody}>
          <div className={styles.section}>
            <span className={`${styles.sectionLabel} font-mono`}>Upcoming</span>
            <div className={styles.upcomingList}>
              {upcomingArticles.map((item) => (
                <div key={item.title} className={styles.upcomingItem}>
                  <div className={styles.cardThumb}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className={styles.cardThumbImg} />
                    ) : (
                      <div className={styles.cardThumbPlaceholder} />
                    )}
                  </div>
                  <div className={styles.upcomingContent}>
                    <span className={`${styles.upcomingBadge} font-mono`}>SCHEDULED</span>
                    <p className={`${styles.upcomingTitle} font-body`}>{item.title}</p>
                    <span className={`${styles.upcomingDate} font-mono`}>Releases {item.expectedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <span className={`${styles.sectionLabel} font-mono`}>Latest</span>
            <div className={styles.latestList}>
              {latestArticles.map((item) => (
                <Link key={item.slug} href={item.slug} onClick={onClose} className={styles.latestItem}>
                  <div className={styles.cardThumb}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className={styles.cardThumbImg} />
                    ) : (
                      <div className={styles.cardThumbPlaceholder} />
                    )}
                  </div>
                  <div className={styles.latestContent}>
                    <div className={styles.latestHeader}>
                      <span
                        className={`${styles.statusBadge} ${
                          item.status === 'RESOLVED' ? styles.statusResolved : styles.statusOngoing
                        } font-mono`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className={`${styles.latestTitle} font-body`}>{item.title}</p>
                    <span className={`${styles.latestDate} font-mono`}>Published {item.publishedAt}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <Link href="/articles" onClick={onClose} className={styles.viewAllButton}>
          <span>View all articles</span>
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </>
  );
}