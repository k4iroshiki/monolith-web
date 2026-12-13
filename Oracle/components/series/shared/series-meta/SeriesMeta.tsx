"use client";

import { Calendar, Layers } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./SeriesMeta.module.css";

interface SeriesMetaProps {
  totalParts: number;
  updatedAt: string;
}

export function SeriesMeta({ totalParts, updatedAt }: SeriesMetaProps) {
  const { t } = useOracleTranslation();
  const partLabel =
    totalParts === 1
      ? t.seriesPage.partSingular
      : t.seriesPage.partPlural;

  return (
    <dl className={styles.metaGrid}>
      <div className={styles.metaRow}>
        <dt className={`${styles.metaLabel} font-mono`}>
          <Layers size={12} aria-hidden="true" />
          <span>{t.seriesPage.statsParts}</span>
        </dt>
        <dd className={`${styles.metaValue} font-mono`}>
          {totalParts} {partLabel}
        </dd>
      </div>

      <div className={styles.metaRow}>
        <dt className={`${styles.metaLabel} font-mono`}>
          <Calendar size={12} aria-hidden="true" />
          <span>{t.seriesPage.updatedPrefix}</span>
        </dt>
        <dd className={`${styles.metaValue} font-mono`}>{updatedAt}</dd>
      </div>
    </dl>
  );
}
