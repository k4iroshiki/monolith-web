import Link from 'next/link';
import { ArrowUpRight, Layers, Clock } from 'lucide-react';
import styles from './SeriesCard.module.css';

type SeriesCategory = 'development' | 'creativity';
type SeriesStatus = 'active' | 'ongoing' | 'resolved' | 'archived' | 'critical';

export interface SeriesCardProps {
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  status?: SeriesStatus;
  totalParts: number;
  coverImage?: string | null;
  updatedAt: string;
}

const CATEGORY_LABEL: Record<SeriesCategory, string> = {
  development: 'Development',
  creativity: 'Creativity',
};

const STATUS_LABEL: Record<SeriesStatus, string> = {
  active: 'Active',
  ongoing: 'Ongoing',
  resolved: 'Resolved',
  archived: 'Archived',
  critical: 'Critical',
};

export function SeriesCard({
  slug,
  title,
  description,
  category,
  status,
  totalParts,
  coverImage,
  updatedAt,
}: SeriesCardProps) {
  return (
    <Link
      href={`/series/${slug}`}
      className={styles.card}
    >
      <span className={styles.cornerTick} aria-hidden="true" />

      <div className={styles.badgeRow}>
        <span className={`${styles.categoryBadge} ${styles[category]}`}>
          {CATEGORY_LABEL[category]}
        </span>
        {status && (
          <span className={`${styles.statusBadge} ${styles[`status-${status}`]}`}>
            {STATUS_LABEL[status]}
          </span>
        )}
      </div>

      <h3 className={`${styles.title} font-zzz`}>{title}</h3>
      <p className={`${styles.description} font-body`}>{description}</p>

      <div className={styles.footer}>
        <div className={`${styles.meta} font-mono`}>
          <span className={styles.partCount}>
            <Layers size={12} />
            {totalParts} {totalParts === 1 ? 'part' : 'parts'}
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.date}>
            <Clock size={12} />
            {updatedAt}
          </span>
        </div>
        <ArrowUpRight size={16} className={styles.arrow} />
      </div>
    </Link>
  );
}
