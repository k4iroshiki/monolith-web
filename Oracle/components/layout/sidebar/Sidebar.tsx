"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import { X, Search, ArrowUpRight } from 'lucide-react';
import styles from './Sidebar.module.css';

export interface UpcomingArticle {
  id: string;
  title: string;
  expectedDate: string;
  imageUrl?: string;
}

export interface LatestArticle {
  id: string;
  title: string;
  slug: string;
  status: 'RESOLVED' | 'ONGOING' | 'ACTIVE';
  publishedAt: string;
  imageUrl?: string;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  upcomingArticles: UpcomingArticle[];
  latestArticles: LatestArticle[];
}

export function Sidebar({
  isOpen,
  onClose,
  upcomingArticles,
  latestArticles,
}: SidebarProps) {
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
  }, [isOpen, onClose]);

  return (
    <>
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
                <div key={item.id} className={styles.upcomingItem}>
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
                <Link key={item.id} href={`/articles/${item.slug}`} onClick={onClose} className={styles.latestItem}>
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