"use client";

import { RotateCcw, SearchX } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  onClearFilters: () => void;
}

export function EmptyState({ onClearFilters }: EmptyStateProps) {
  const { t } = useOracleTranslation();

  return (
    <div className={styles.emptyState}>
      <SearchX size={36} className={styles.icon} aria-hidden="true" />
      <h3 className={`${styles.title} font-display`}>{t.articles.emptyTitle}</h3>
      <p className={styles.message}>{t.articles.emptyMessage}</p>
      <button
        type="button"
        className={`${styles.actionBtn} font-mono`}
        onClick={onClearFilters}
      >
        <RotateCcw size={14} aria-hidden="true" />
        <span>{t.articles.emptyReset}</span>
      </button>
    </div>
  );
}
