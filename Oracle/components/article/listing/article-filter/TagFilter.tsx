"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Filter.module.css";

export interface TagFilterItem {
  id: string;
  label: string;
  count: number;
}

interface TagFilterProps {
  tags: TagFilterItem[];
  selectedTags: string[];
  onToggle: (id: string) => void;
}

const POPULAR_LIMIT = 6;

export function TagFilter({ tags, selectedTags, onToggle }: TagFilterProps) {
  const { t } = useOracleTranslation();
  const [showAll, setShowAll] = useState(false);

  const sortedNonEmpty = useMemo(
    () =>
      tags
        .filter((tag) => tag.count > 0)
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    [tags],
  );

  if (sortedNonEmpty.length === 0) return null;

  const hasMore = sortedNonEmpty.length > POPULAR_LIMIT;
  const visibleTags = showAll
    ? sortedNonEmpty
    : sortedNonEmpty.slice(0, POPULAR_LIMIT);

  return (
    <section className={styles.filterSection} aria-labelledby="filter-tag-heading">
      <h3 id="filter-tag-heading" className={`${styles.sectionHeading} font-mono`}>
        {t.articles.tagsHeading}
      </h3>
      <div className={styles.tagCloud}>
        {visibleTags.map((tag) => {
          const isActive = selectedTags.includes(tag.id);
          return (
            <button
              key={tag.id}
              type="button"
              className={`${styles.tagBtn} ${isActive ? styles.tagActive : ""} font-mono`}
              onClick={() => onToggle(tag.id)}
              aria-pressed={isActive}
            >
              <span>#{tag.label}</span>
              <span className={styles.tagCount}>{tag.count}</span>
            </button>
          );
        })}
      </div>

      {hasMore && (
        <button
          type="button"
          className={`${styles.showAllBtn} font-mono`}
          onClick={() => setShowAll((prev) => !prev)}
          aria-expanded={showAll}
        >
          <span>
            {showAll
              ? t.articles.showLessTags
              : `${t.articles.showAllTags} (${sortedNonEmpty.length})`}
          </span>
          {showAll ? (
            <ChevronUp size={13} aria-hidden="true" />
          ) : (
            <ChevronDown size={13} aria-hidden="true" />
          )}
        </button>
      )}
    </section>
  );
}
