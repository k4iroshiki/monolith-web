"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Header.module.css";

export type ListingCategory = "development" | "creativity";

export interface ListingHeaderProps {
  category?: ListingCategory;
  totalArticles: number;
  categoriesCount: number;
  lastUpdatedAt: string | null;
}

const RULER_TICK_COUNT = 49;

export function ListingHeader({
  category,
  totalArticles,
  categoriesCount,
  lastUpdatedAt,
}: ListingHeaderProps) {
  const { locale, t } = useOracleTranslation();

  const categoryLabel =
    category === "development"
      ? t.articles.categoryDevelopment
      : category === "creativity"
        ? t.articles.categoryCreativity
        : null;

  const formattedUpdated = lastUpdatedAt
    ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(lastUpdatedAt))
    : t.articles.statsUnavailable;

  return (
    <header className={styles.header} aria-labelledby="listing-heading">
      <div className={styles.rail}>
        <div className={styles.auroraLayer} aria-hidden="true">
          <div className={styles.auroraPrimary} />
          <div className={styles.auroraSecondary} />
        </div>

        <div className={styles.grid}>
          <div className={styles.leftCell}>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <ol className={`${styles.breadcrumbList} font-mono`}>
                <li>
                  <Link href="/" className={styles.breadcrumbLink}>
                    {t.articles.breadcrumbHome}
                  </Link>
                </li>
                <li className={styles.breadcrumbSep} aria-hidden="true">
                  <ChevronRight size={12} />
                </li>
                <li>
                  {categoryLabel ? (
                    <Link href="/articles" className={styles.breadcrumbLink}>
                      {t.articles.breadcrumbArticles}
                    </Link>
                  ) : (
                    <span className={styles.breadcrumbCurrent} aria-current="page">
                      {t.articles.breadcrumbArticles}
                    </span>
                  )}
                </li>
                {categoryLabel && (
                  <>
                    <li className={styles.breadcrumbSep} aria-hidden="true">
                      <ChevronRight size={12} />
                    </li>
                    <li>
                      <span className={styles.breadcrumbCurrent} aria-current="page">
                        {categoryLabel}
                      </span>
                    </li>
                  </>
                )}
              </ol>
            </nav>

            <div className={styles.titleBlock}>
              <SplitText
                id="listing-heading"
                as="h1"
                text={t.articles.title}
                className={`${styles.title} font-display`}
                delay={0.08}
              />
              <p className={styles.description}>{t.articles.description}</p>
            </div>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            className={styles.verticalDivider}
          />

          <div className={styles.rightCell}>
            <dl className={styles.statsGrid}>
              <div className={styles.statRow}>
                <dt className={`${styles.statLabel} font-mono`}>
                  {t.articles.statsArticles}
                </dt>
                <dd className={`${styles.statValue} font-mono`}>
                  {String(totalArticles).padStart(2, "0")}
                </dd>
              </div>
              <div className={styles.statRow}>
                <dt className={`${styles.statLabel} font-mono`}>
                  {t.articles.statsCategories}
                </dt>
                <dd className={`${styles.statValue} font-mono`}>
                  {String(categoriesCount).padStart(2, "0")}
                </dd>
              </div>
              <div className={styles.statRow}>
                <dt className={`${styles.statLabel} font-mono`}>
                  {t.articles.statsUpdated}
                </dt>
                <dd className={`${styles.statValue} font-mono`}>
                  <time dateTime={lastUpdatedAt ?? undefined}>
                    {formattedUpdated}
                  </time>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className={styles.rulerTrack} aria-hidden="true">
          <div className={styles.rulerTicks}>
            {Array.from({ length: RULER_TICK_COUNT }).map((_, i) => {
              const isMajor = i % 6 === 0;
              const isMid = !isMajor && i % 3 === 0;
              return (
                <span
                  key={i}
                  className={`${styles.tick} ${
                    isMajor
                      ? styles.tickMajor
                      : isMid
                        ? styles.tickMid
                        : styles.tickMinor
                  }`}
                />
              );
            })}
          </div>
          <GridLine orientation="horizontal" origin="left" delay={0.14} />
        </div>
      </div>
    </header>
  );
}
