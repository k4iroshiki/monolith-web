"use client";

import { X } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./ActiveFilters.module.css";

export interface ActiveFilterItem {
  id: string;
  label: string;
  type: "category" | "tag" | "search" | "sort";
}

interface ActiveFiltersProps {
  filters: ActiveFilterItem[];
  totalResults?: number;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function ActiveFilters({
  filters,
  totalResults,
  onRemove,
  onClearAll,
}: ActiveFiltersProps) {
  const { t } = useOracleTranslation();

  if (filters.length === 0) return null;

  return (
    <div
      className={styles.container}
      role="region"
      aria-label={t.articles.activeFiltersLabel}
    >
      <div className={styles.left}>
        {typeof totalResults === "number" && (
          <span className={`${styles.resultsCount} font-mono`}>
            {totalResults} {t.articles.resultsCount}
          </span>
        )}
        <div className={styles.chips}>
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`${styles.chip} font-mono`}
              onClick={() => onRemove(filter.id)}
            >
              <span>{filter.label}</span>
              <X size={13} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={`${styles.clearBtn} font-mono`}
        onClick={onClearAll}
      >
        {t.articles.clearAll}
      </button>
    </div>
  );
}
