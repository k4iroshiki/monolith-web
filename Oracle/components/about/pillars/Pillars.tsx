"use client";

import Link from "next/link";
import { ArrowUpRight, Code2, Palette } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Pillars.module.css";

export interface PillarStats {
  developmentArticles: number | null;
  developmentSeries: number | null;
  creativityArticles: number | null;
  creativitySeries: number | null;
  hasError?: boolean;
}

interface PillarsProps {
  stats: PillarStats;
}

export function Pillars({ stats }: PillarsProps) {
  const { t } = useOracleTranslation();
  const p = t.aboutPage.pillars;

  const formatValue = (val: number | null) =>
    val === null ? p.unavailableLabel : String(val);

  const isEmpty =
    !stats.hasError &&
    stats.developmentArticles === 0 &&
    stats.developmentSeries === 0 &&
    stats.creativityArticles === 0 &&
    stats.creativitySeries === 0;

  const pillars = [
    {
      key: "development",
      icon: Code2,
      title: p.items.development.title,
      description: p.items.development.description,
      articles: stats.developmentArticles,
      series: stats.developmentSeries,
      articlesHref: "/articles?category=development",
      seriesHref: "/series?category=development",
    },
    {
      key: "creativity",
      icon: Palette,
      title: p.items.creativity.title,
      description: p.items.creativity.description,
      articles: stats.creativityArticles,
      series: stats.creativitySeries,
      articlesHref: "/articles?category=creativity",
      seriesHref: "/series?category=creativity",
    },
  ] as const;

  return (
    <section id="pillars" className={styles.section} aria-labelledby="pillars-heading">
      <div className={styles.rail}>
        <div className={styles.headerCell}>
          <div className={`${styles.sectionMeta} font-mono`}>
            <span className={styles.sectionNumber}>{p.sectionNumber}</span>
            <span className={styles.sectionLabel}>{p.label}</span>
          </div>
          <h2 id="pillars-heading" className={`${styles.heading} font-display`}>
            {p.heading}
          </h2>
          {stats.hasError && (
            <p className={`${styles.noticeError} font-mono`} role="status">
              {p.errorNotice}
            </p>
          )}
          {isEmpty && (
            <p className={`${styles.noticeMuted} font-mono`} role="status">
              {p.emptyNotice}
            </p>
          )}
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.columns}>
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.key} className={styles.columnWrapper}>
                <article className={styles.pillarCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.iconBox} aria-hidden="true">
                      <Icon size={20} strokeWidth={1.6} />
                    </span>
                    <h3 className={`${styles.pillarTitle} font-display`}>
                      {pillar.title}
                    </h3>
                    <p className={styles.pillarDesc}>{pillar.description}</p>
                  </div>

                  <div className={`${styles.statsRow} font-mono`}>
                    <Link href={pillar.articlesHref} className={styles.statLink}>
                      <span className={styles.statValue}>
                        {formatValue(pillar.articles)}
                      </span>
                      <span className={styles.statLabel}>
                        {p.articlesLabel}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    </Link>

                    <Link href={pillar.seriesHref} className={styles.statLink}>
                      <span className={styles.statValue}>
                        {formatValue(pillar.series)}
                      </span>
                      <span className={styles.statLabel}>
                        {p.seriesLabel}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    </Link>
                  </div>
                </article>

                {idx === 0 && (
                  <GridLine
                    orientation="vertical"
                    origin="top"
                    className={styles.verticalDivider}
                  />
                )}
              </div>
            );
          })}
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
