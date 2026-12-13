"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "@/components/article/listing/empty-state/EmptyState.module.css";
import pageStyles from "./page.module.css";

interface ArticlesErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ArticlesError({ reset }: ArticlesErrorProps) {
  const { t } = useOracleTranslation();

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.rail}>
        <div className={pageStyles.main}>
          <div className={styles.emptyState} role="alert">
            <AlertTriangle size={36} className={styles.icon} aria-hidden="true" />
            <h1 className={`${styles.title} font-display`}>
              {t.articles.errorTitle}
            </h1>
            <p className={styles.message}>{t.articles.errorMessage}</p>
            <button
              type="button"
              className={`${styles.actionBtn} font-mono`}
              onClick={reset}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t.articles.errorRetry}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
