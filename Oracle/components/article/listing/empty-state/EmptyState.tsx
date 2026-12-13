"use client";

import { RotateCcw, SearchX } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onClearFilters?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onClearFilters,
  icon,
}: EmptyStateProps) {
  const { t } = useOracleTranslation();

  return (
    <div className={styles.emptyState}>
      {icon ?? <SearchX size={36} className={styles.icon} aria-hidden="true" />}
      <h3 className={`${styles.title} font-display`}>
        {title ?? t.articles.emptyTitle}
      </h3>
      <p className={styles.message}>{message ?? t.articles.emptyMessage}</p>
      {onClearFilters && (
        <button
          type="button"
          className={`${styles.actionBtn} font-mono`}
          onClick={onClearFilters}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>{actionLabel ?? t.articles.emptyReset}</span>
        </button>
      )}
    </div>
  );
}
