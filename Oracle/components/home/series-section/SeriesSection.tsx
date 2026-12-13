"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./SeriesSection.module.css";

export type SeriesCategory = "development" | "creativity";
export type SeriesStatus = "ACTIVE" | "ONGOING" | "RESOLVED";

export interface SeriesPartItem {
  order: number;
  title: string;
  slug: string;
}

export interface SeriesCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  status: SeriesStatus;
  totalParts: number;
  parts: SeriesPartItem[];
  updatedAt: string;
}

interface SeriesSectionProps {
  series: SeriesCardData[];
  maxItems?: number;
  archiveHref?: string;
}

type FilterTab = "all" | SeriesCategory;

export function SeriesSection({
  series,
  maxItems = 4,
  archiveHref = "/series",
}: SeriesSectionProps) {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const counts = useMemo(
    () => ({
      all: series.length,
      development: series.filter((s) => s.category === "development").length,
      creativity: series.filter((s) => s.category === "creativity").length,
    }),
    [series]
  );

  // Hide empty filters — only show filter bar when >1 category has data
  const availableTabs = useMemo(() => {
    const categoryTabs: { key: FilterTab; label: string }[] = [];
    if (counts.development > 0) {
      categoryTabs.push({ key: "development", label: t.series.developmentTab });
    }
    if (counts.creativity > 0) {
      categoryTabs.push({ key: "creativity", label: t.series.creativityTab });
    }
    if (categoryTabs.length <= 1) return [];
    return [{ key: "all" as const, label: t.series.allTab }, ...categoryTabs];
  }, [counts, t.series]);

  const filtered = useMemo(() => {
    const list =
      activeTab === "all" ? series : series.filter((s) => s.category === activeTab);
    return list.slice(0, maxItems);
  }, [series, activeTab, maxItems]);

  if (series.length === 0) {
    return null;
  }

  return (
    <section
      id="series"
      className={styles.section}
      aria-labelledby="series-section-heading"
    >
      <div className={styles.rail}>
        <div className={styles.headerRow}>
          <SplitText
            id="series-section-heading"
            as="h2"
            text={t.series.heading}
            className={`${styles.sectionTitle} font-display`}
            inView
          />

          <div className={styles.headerRight}>
            {availableTabs.length > 0 && (
              <div className={styles.tabs} role="tablist" aria-label={t.series.heading}>
                {availableTabs.map((tab) => {
                  const isActive = tab.key === activeTab;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.key)}
                      className={`${styles.tab} font-mono ${isActive ? styles.tabActive : ""}`}
                    >
                      <span>{tab.label}</span>
                      <span className={styles.tabCount}>{counts[tab.key]}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <Link href={archiveHref} className={`${styles.viewAll} font-mono`}>
              <span>{t.series.viewAll}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className={styles.seriesList}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {filtered.map((item) => {
              const firstPart = item.parts[0];
              const startHref = firstPart
                ? `/articles/${firstPart.slug}`
                : `/series/${item.slug}`;
              const categoryLabel =
                item.category === "development"
                  ? t.series.developmentTab
                  : t.series.creativityTab;

              return (
                <article key={item.id} className={styles.seriesCard}>
                  {/* Left cell: Category, title, description, count, start reading */}
                  <div className={styles.infoCell}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                      <div className={styles.metaRow}>
                        <span className={`${styles.badgeCategory} font-mono`}>
                          {categoryLabel}
                        </span>
                        <span className={`${styles.partsCount} font-mono`}>
                          <Layers size={13} aria-hidden="true" />
                          <span>
                            {item.totalParts}{" "}
                            {item.totalParts === 1
                              ? t.series.partLabel
                              : t.series.partsLabel}
                          </span>
                        </span>
                      </div>

                      <h3 className={`${styles.cardTitle} font-display`}>{item.title}</h3>
                      <p className={styles.cardExcerpt}>{item.description}</p>
                    </div>

                    <div className={styles.cardActions}>
                      <Link href={startHref} className={styles.startBtn}>
                        <span>{t.series.startReading}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      <Link href={`/series/${item.slug}`} className={styles.seriesDetailLink}>
                        <span>{t.series.viewSeries}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  <GridLine
                    orientation="vertical"
                    origin="top"
                    className={styles.verticalDivider}
                  />

                  {/* Right cell: Numbered parts connected by grid lines */}
                  <div className={styles.partsCell}>
                    <ol className={styles.partList}>
                      {item.parts.slice(0, 5).map((part) => (
                        <li key={part.slug} className={styles.partItem}>
                          <Link href={`/articles/${part.slug}`} className={styles.partLink}>
                            <span className={`${styles.partOrder} font-mono`}>
                              {String(part.order).padStart(2, "0")}
                            </span>
                            <span className={styles.partTitle}>{part.title}</span>
                            <ArrowRight
                              size={14}
                              className={styles.partArrow}
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      ))}
                    </ol>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <GridLine orientation="horizontal" origin="right" />
      </div>
    </section>
  );
}
