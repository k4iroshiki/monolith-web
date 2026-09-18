import { Clock } from 'lucide-react';
import styles from './ArticleMeta.module.css';

interface ArticleMetaProps {
  date: string;
  readTime: string;
}

export function ArticleMeta({ date, readTime }: ArticleMetaProps) {
  return (
    <div className={`${styles.meta} font-mono`}>
      <span>{date}</span>
      <span className={styles.metaDot} aria-hidden="true" />
      <span className={styles.readTime}>
        <Clock size={12} />
        {readTime}
      </span>
    </div>
  );
}
