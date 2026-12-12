'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import styles from './Category.module.css';

/**
 * Series Showcase Section — Blog Home
 * ─────────────────────────────────────────────────────────────────────────
 * Featured series grouped into two categories (Development, Creativity),
 * switched via a tab control. Each card shows series title, description,
 * part count, status badge, and cover image (if available).
 *
 * Data comes from getFeaturedSeries() → GET /series?featured=true
 * Blog never touches Prisma directly — always via NEXT_PUBLIC_API_URL
 * (per AGENTS.md Bab 1/7).
 *
 * Color tokens (per DESIGN-SYSTEM.md Bab 2):
 *   development → Slate Indigo #5C6BC0
 *   creativity  → Soft Violet-Indigo #8676D9
 *   status RESOLVED → #5C6BC0 · ONGOING → Amber #F5B942 · ACTIVE → Amber #F5B942
 */

export type SeriesCategory = 'development' | 'creativity';
export type SeriesStatus = 'ACTIVE' | 'ONGOING' | 'RESOLVED';

export interface SeriesCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  status: SeriesStatus;
  totalParts: number;
  coverImage?: string | null;
  updatedAt: string; // ISO date string
}

interface CategorySectionProps {
  series: SeriesCardData[];
  /** Max cards shown per category. Defaults to 3. */
  maxPerCategory?: number;
  /** Link target for "view all". Defaults to /series. */
  archiveHref?: string;
}

const TABS: SeriesCategory[] = ['development', 'creativity'];

const CATEGORY_META: Record<SeriesCategory, { label: string; accent: string }> = {
  development: { label: 'Development', accent: 'var(--color-development)' },
  creativity: { label: 'Creativity', accent: 'var(--color-design)' },
};

const STATUS_META: Record<SeriesStatus, { label: string; color: string }> = {
  ACTIVE: { label: 'ACTIVE', color: 'var(--color-badge-active)' },
  ONGOING: { label: 'ONGOING', color: 'var(--color-badge-active)' },
  RESOLVED: { label: 'RESOLVED', color: 'var(--color-badge-completed)' },
};

const ENTRANCE = { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };
const EXIT = { duration: 0.18, ease: [0.4, 0, 1, 1] as const };

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function CategorySection({
  series,
  maxPerCategory = 3,
  archiveHref = '/series',
}: CategorySectionProps) {
  const [activeTab, setActiveTab] = useState<SeriesCategory>('development');

  const filtered = useMemo(
    () => series.filter((s) => s.category === activeTab).slice(0, maxPerCategory),
    [series, activeTab, maxPerCategory]
  );

  const categoryCounts = useMemo(() => {
    return series.reduce<Record<SeriesCategory, number>>(
      (acc, s) => {
        acc[s.category] = (acc[s.category] ?? 0) + 1;
        return acc;
      },
      { development: 0, creativity: 0 }
    );
  }, [series]);

  return (
    <section className={styles.section} aria-labelledby="series-showcase-heading">
      <div className={styles.topRule} aria-hidden="true" />
      <div className={styles.header}>
        <div>
          <p className={`${styles.eyebrow} font-mono`}>SERIES</p>
          <h2 id="series-showcase-heading" className={`${styles.title} font-zzz`}>
            Series Collections
          </h2>
        </div>

        <Link href={archiveHref} className={`${styles.viewAll} font-mono`}>
          <span>VIEW ALL</span>
          <ArrowUpRight size={16} className={styles.viewAllArrow} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Filter series by category">
        {TABS.map((tab) => {
          const meta = CATEGORY_META[tab];
          const isActive = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tab} font-mono ${isActive ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab)}
              style={{ '--tab-accent': meta.accent } as CSSProperties}
            >
              {meta.label}
              <span className={styles.tabCount}>{categoryCounts[tab]}</span>
              {isActive && (
                <motion.span
                  layoutId="category-tab-indicator"
                  className={styles.tabIndicator}
                  transition={ENTRANCE}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className={styles.body}>
        {filtered.length === 0 ? (
          <EmptyState categoryLabel={CATEGORY_META[activeTab].label} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              className={styles.grid}
              variants={{
                initial: { opacity: 0, y: 12 },
                animate: { opacity: 1, y: 0, transition: ENTRANCE },
                exit: { opacity: 0, y: -8, transition: EXIT },
              }}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {filtered.map((item, index) => (
                <SeriesCard key={item.id} series={item} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}

function SeriesCard({ series, index }: { series: SeriesCardData; index: number }) {
  const catMeta = CATEGORY_META[series.category];
  const statusMeta = STATUS_META[series.status];

  return (
    <motion.article
      className={styles.card}
      style={{ '--card-accent': catMeta.accent } as CSSProperties}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...ENTRANCE, delay: index * 0.05 }}
    >
      <Link href={`/series/${series.slug}`} className={styles.cardLink}>
        <div className={styles.cardHeader}>
          <span
            className={`${styles.badgeStatus} font-mono`}
            style={{ '--status-color': statusMeta.color } as CSSProperties}
          >
            {statusMeta.label}
          </span>
          <span className={`${styles.badgeCategory} font-mono`}>{catMeta.label.toUpperCase()}</span>
        </div>

        {series.coverImage ? (
          <div className={styles.cardMedia}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={series.coverImage} alt="" className={styles.cardImage} loading="lazy" />
          </div>
        ) : null}

        <h3 className={`${styles.cardTitle} font-zzz`}>{series.title}</h3>
        <p className={`${styles.cardExcerpt} font-body`}>{series.description}</p>

        <div className={styles.cardFooter}>
          <span className={`${styles.cardMeta} font-mono`}>
            <span className={styles.partCount}>
              <Layers size={12} />
              {series.totalParts} {series.totalParts === 1 ? 'part' : 'parts'}
            </span>
            <span className={styles.metaDot} aria-hidden="true">·</span>
            {formatDate(series.updatedAt)}
          </span>
          <ArrowRight size={16} className={styles.cardAction} aria-hidden="true" />
        </div>
      </Link>
    </motion.article>
  );
}

function EmptyState({ categoryLabel }: { categoryLabel: string }) {
  return (
    <div className={styles.stateBox} role="status">
      <p className={`${styles.stateText} font-mono`}>
        No series found for {categoryLabel}. Try another category.
      </p>
    </div>
  );
}