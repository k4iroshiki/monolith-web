import { Clock, Calendar } from 'lucide-react';
import styles from './ArticleHeader.module.css';

interface ArticleHeaderProps {
  title: string;
  category: string;
  status: string;
  date: string;
  readTime: string;
}

export function ArticleHeader({ title, category, status, date, readTime }: ArticleHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.badgeRow}>
        <span className={`${styles.badge} ${styles.categoryBadge}`}>{category}</span>
        <span className={`${styles.badge} ${styles.statusBadge}`}>{status}</span>
      </div>
      <h1 className={`${styles.title} font-zzz`}>{title}</h1>
      <div className={`${styles.meta} font-mono`}>
        <div className={styles.metaItem}>
          <Calendar size={14} />
          <span>{date}</span>
        </div>
        <span className={styles.metaDot} />
        <div className={styles.metaItem}>
          <Clock size={14} />
          <span>{readTime}</span>
        </div>
      </div>
    </header>
  );
}
