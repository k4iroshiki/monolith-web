"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import emptyStyles from "@/components/article/listing/empty-state/EmptyState.module.css";
import seriesPageStyles from "../page.module.css";

interface SeriesDetailErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function SeriesDetailError({ reset }: SeriesDetailErrorProps) {
  const { t } = useOracleTranslation();

  return (
    <div className={seriesPageStyles.page}>
      <div className={seriesPageStyles.rail}>
        <div className={seriesPageStyles.content}>
          <div className={emptyStyles.emptyState} role="alert">
            <AlertTriangle size={36} className={emptyStyles.icon} aria-hidden="true" />
            <h1 className={`${emptyStyles.title} font-display`}>
              {t.seriesPage.errorTitle}
            </h1>
            <p className={emptyStyles.message}>{t.seriesPage.errorMessage}</p>
            <button
              type="button"
              className={`${emptyStyles.actionBtn} font-mono`}
              onClick={reset}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t.seriesPage.errorRetry}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
