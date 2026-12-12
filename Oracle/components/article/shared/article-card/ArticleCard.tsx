import Link from 'next/link';
import { ArrowUpRight, Clock } from 'lucide-react';
import styles from './ArticleCard.module.css';

export type ArticleCategory = 'development' | 'creativity';
export type ArticleStatus = 'active' | 'ongoing' | 'resolved' | 'archived' | 'critical';

export interface ArticleCardProps {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  status?: ArticleStatus;
  date: string;      // pre-formatted, e.g. "12 Feb 2026"
  readTime: string;  // e.g. "6 min read"
  tags?: string[];
  featured?: boolean;
}

const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  development: 'Development',
  creativity: 'Creativity',
};

const STATUS_LABEL: Record<ArticleStatus, string> = {
  active: 'Active',
  ongoing: 'Ongoing',
  resolved: 'Resolved',
  archived: 'Archived',
  critical: 'Critical',
};

export function ArticleCard({
  slug,
  title,
  excerpt,
  category,
  status,
  date,
  readTime,
  tags = [],
  featured = false,
}: ArticleCardProps) {
  return (
    <Link
      href={`/articles/${slug}`}
      className={`${styles.card} ${featured ? styles.featured : ''}`}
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
      <p className={`${styles.excerpt} font-body`}>{excerpt}</p>

      <div className={styles.footer}>
        <div className={`${styles.meta} font-mono`}>
          <span>{date}</span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.readTime}>
            <Clock size={12} />
            {readTime}
          </span>
        </div>
        <ArrowUpRight size={16} className={styles.arrow} />
      </div>

      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className={`${styles.tag} font-mono`}>
              #{tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}