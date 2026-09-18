import { X } from 'lucide-react';
import styles from './ActiveFilters.module.css';

interface ActiveFilter {
  id: string;
  label: string;
  type: 'category' | 'tag' | 'year' | 'search';
}

interface ActiveFiltersProps {
  filters: ActiveFilter[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function ActiveFilters({ filters, onRemove, onClearAll }: ActiveFiltersProps) {
  if (filters.length === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.chips}>
        {filters.map((filter) => (
          <button
            key={filter.id}
            className={`${styles.chip} font-mono`}
            onClick={() => onRemove(filter.id)}
          >
            {filter.label}
            <X size={14} />
          </button>
        ))}
      </div>
      <button className={`${styles.clearBtn} font-mono`} onClick={onClearAll}>
        Clear all
      </button>
    </div>
  );
}
