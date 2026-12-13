"use client";

import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Filter.module.css";

export interface CategoryFilterItem {
  id: string;
  label: string;
  count: number;
}

interface CategoryFilterProps {
  categories: CategoryFilterItem[];
  selectedCategory?: string;
  onSelect: (id: string) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelect,
}: CategoryFilterProps) {
  const { t } = useOracleTranslation();
  const visibleCategories = categories.filter((c) => c.count > 0);

  if (visibleCategories.length === 0) return null;

  return (
    <section className={styles.filterSection} aria-labelledby="filter-cat-heading">
      <h3 id="filter-cat-heading" className={`${styles.sectionHeading} font-mono`}>
        {t.articles.categoriesHeading}
      </h3>
      <ul className={styles.list}>
        {visibleCategories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <li key={cat.id}>
              <button
                type="button"
                className={`${styles.filterBtn} ${isActive ? styles.active : ""}`}
                onClick={() => onSelect(cat.id)}
                aria-pressed={isActive}
              >
                <span className={styles.filterLabel}>{cat.label}</span>
                <span className={`${styles.count} font-mono`}>
                  {String(cat.count).padStart(2, "0")}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
