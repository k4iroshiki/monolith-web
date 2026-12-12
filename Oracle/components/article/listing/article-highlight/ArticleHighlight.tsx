import Link from 'next/link';
import { ArrowUpRight, Clock } from 'lucide-react';
import styles from './ArticleHighlight.module.css';
import { ArticleCategory, ArticleStatus } from '../../shared/article-card/ArticleCard';

export interface ArticleHighlightProps {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  status?: ArticleStatus;
  date: string;
  readTime: string;
  tags?: string[];
  imageUrl?: string;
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

export function ArticleHighlight({
  slug,
  title,
  excerpt,
  category,
  status,
  date,
  readTime,
  tags = [],
  imageUrl,
}: ArticleHighlightProps) {
  return (
    <div className={styles.highlight}>
      <Link href={`/articles/${slug}`} className={styles.container}>
        {imageUrl && (
          <div className={styles.imageWrapper}>
            <img src={imageUrl} alt={title} className={styles.image} />
          </div>
        )}
        <div className={styles.content}>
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
          <h2 className={`${styles.title} font-zzz`}>{title}</h2>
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
            <ArrowUpRight size={20} className={styles.arrow} />
          </div>
        </div>
      </Link>
    </div>
  );
}
