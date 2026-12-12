import { SearchX } from 'lucide-react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  onClearFilters: () => void;
}

export function EmptyState({ onClearFilters }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <SearchX size={48} className={styles.icon} />
      <h3 className={`${styles.title} font-zzz`}>No articles found</h3>
      <p className={`${styles.message} font-body`}>
        We couldn&apos;t find any articles matching your current filters.
      </p>
      <button className={styles.actionBtn} onClick={onClearFilters}>
        Clear all filters
      </button>
    </div>
  );
}
