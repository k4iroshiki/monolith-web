import styles from './Filter.module.css';

interface YearFilterProps {
  years: { year: string; count: number }[];
  selectedYear?: string;
  onSelect: (year: string) => void;
}

export function YearFilter({ years, selectedYear, onSelect }: YearFilterProps) {
  return (
    <div className={styles.filterSection}>
      <h3 className={`${styles.title} font-zzz`}>Archive</h3>
      <ul className={styles.list}>
        {years.map((y) => (
          <li key={y.year}>
            <button
              className={`${styles.filterBtn} ${selectedYear === y.year ? styles.active : ''} font-body`}
              onClick={() => onSelect(y.year)}
            >
              <span>{y.year}</span>
              <span className={`${styles.count} font-mono`}>{y.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
