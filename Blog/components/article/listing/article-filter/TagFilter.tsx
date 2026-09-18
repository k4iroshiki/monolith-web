import styles from './Filter.module.css';

interface TagFilterProps {
  tags: { id: string; label: string }[];
  selectedTags: string[];
  onToggle: (id: string) => void;
}

export function TagFilter({ tags, selectedTags, onToggle }: TagFilterProps) {
  return (
    <div className={styles.filterSection}>
      <h3 className={`${styles.title} font-zzz`}>Topics</h3>
      <div className={styles.tagCloud}>
        {tags.map((tag) => (
          <button
            key={tag.id}
            className={`${styles.tagBtn} ${selectedTags.includes(tag.id) ? styles.active : ''} font-mono`}
            onClick={() => onToggle(tag.id)}
          >
            #{tag.label}
          </button>
        ))}
      </div>
    </div>
  );
}
