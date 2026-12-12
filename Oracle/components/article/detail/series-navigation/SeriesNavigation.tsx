import Link from 'next/link';
import { ChevronLeft, ChevronRight, Layers, List } from 'lucide-react';
import type { PostSeriesContext } from '@/types/post';
import styles from './SeriesNavigation.module.css';

interface SeriesNavigationProps {
  series: PostSeriesContext;
  currentSlug: string;
}

export function SeriesNavigation({ series, currentSlug }: SeriesNavigationProps) {
  return (
    <section className={styles.section} aria-label="Series navigation">
      {/* ── Series banner ────────────────────────────────────────────────────── */}
      <div className={styles.banner}>
        <Link href={`/series/${series.slug}`} className={styles.bannerLink}>
          <Layers size={16} className={styles.bannerIcon} aria-hidden="true" />
          <div className={styles.bannerContent}>
            <span className={`${styles.bannerLabel} font-mono`}>
              SERIES — Part {series.currentOrder} of {series.totalParts}
            </span>
            <span className={`${styles.bannerTitle} font-zzz`}>
              {series.title}
            </span>
          </div>
        </Link>
      </div>

      {/* ── Prev / Next ──────────────────────────────────────────────────────── */}
      <div className={styles.navRow}>
        {series.previousPost ? (
          <Link
            href={`/articles/${series.previousPost.slug}`}
            className={`${styles.navCard} ${styles.navPrev}`}
          >
            <span className={`${styles.navDirection} font-mono`}>
              <ChevronLeft size={14} aria-hidden="true" />
              Previous
            </span>
            <span className={`${styles.navTitle} font-body`}>
              {series.previousPost.title}
            </span>
          </Link>
        ) : (
          <div className={`${styles.navCard} ${styles.navDisabled}`}>
            <span className={`${styles.navDirection} font-mono`}>
              <ChevronLeft size={14} aria-hidden="true" />
              Previous
            </span>
            <span className={`${styles.navTitle} font-body`}>
              This is the first part
            </span>
          </div>
        )}

        {series.nextPost ? (
          <Link
            href={`/articles/${series.nextPost.slug}`}
            className={`${styles.navCard} ${styles.navNext}`}
          >
            <span className={`${styles.navDirection} font-mono`}>
              Next
              <ChevronRight size={14} aria-hidden="true" />
            </span>
            <span className={`${styles.navTitle} font-body`}>
              {series.nextPost.title}
            </span>
          </Link>
        ) : (
          <div className={`${styles.navCard} ${styles.navDisabled}`}>
            <span className={`${styles.navDirection} font-mono`}>
              Next
              <ChevronRight size={14} aria-hidden="true" />
            </span>
            <span className={`${styles.navTitle} font-body`}>
              This is the last part
            </span>
          </div>
        )}
      </div>

      {/* ── Playlist ────────────────────────────────────────────────────────── */}
      <details className={styles.playlist}>
        <summary className={styles.playlistSummary}>
          <List size={14} aria-hidden="true" />
          <span className={`${styles.playlistSummaryText} font-mono`}>
            View all {series.totalParts} parts
          </span>
        </summary>
        <ol className={styles.partList} role="list">
          {series.parts.map((part) => {
            const isCurrent = part.slug === currentSlug;
            return (
              <li key={part.id} className={styles.partItem}>
                {isCurrent ? (
                  <span
                    className={`${styles.partLink} ${styles.partCurrent}`}
                    aria-current="page"
                  >
                    <span className={`${styles.partOrder} font-mono`}>
                      {String(part.order).padStart(2, '0')}
                    </span>
                    <span className={`${styles.partTitle} font-body`}>
                      {part.title}
                    </span>
                    <span className={`${styles.partCurrentBadge} font-mono`}>
                      Reading
                    </span>
                  </span>
                ) : (
                  <Link
                    href={`/articles/${part.slug}`}
                    className={styles.partLink}
                  >
                    <span className={`${styles.partOrder} font-mono`}>
                      {String(part.order).padStart(2, '0')}
                    </span>
                    <span className={`${styles.partTitle} font-body`}>
                      {part.title}
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </details>
    </section>
  );
}
