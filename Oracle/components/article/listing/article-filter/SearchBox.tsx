import { Search } from 'lucide-react';
import styles from './Filter.module.css';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <div className={styles.searchBox}>
      <Search size={16} className={styles.searchIcon} />
      <input
        type="text"
        placeholder="Search articles..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${styles.searchInput} font-body`}
      />
    </div>
  );
}
