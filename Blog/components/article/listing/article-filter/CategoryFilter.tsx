import styles from './Filter.module.css';

interface CategoryFilterProps {
  categories: { id: string; label: string; count?: number }[];
  selectedCategory?: string;
  onSelect: (id: string) => void;
}

export function CategoryFilter({ categories, selectedCategory, onSelect }: CategoryFilterProps) {
  return (
    <div className={styles.filterSection}>
      <h3 className={`${styles.title} font-zzz`}>Category</h3>
      <ul className={styles.list}>
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              className={`${styles.filterBtn} ${selectedCategory === cat.id ? styles.active : ''} font-body`}
              onClick={() => onSelect(cat.id)}
            >
              <span>{cat.label}</span>
              {typeof cat.count === 'number' && (
                <span className={`${styles.count} font-mono`}>{cat.count}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
