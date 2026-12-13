"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import styles from "./SeriesSection.module.css";

export type SeriesCategory = "development" | "creativity";
export type SeriesStatus = "ACTIVE" | "ONGOING" | "RESOLVED";

export interface SeriesCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  status: SeriesStatus;
  totalParts: number;
  coverImage?: string | null;
  updatedAt: string;
}

interface SeriesSectionProps {
  series: SeriesCardData[];
  maxItems?: number;
  archiveHref?: string;
}

type FilterTab = "all" | SeriesCategory;

const TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "development", label: "Development" },
  { key: "creativity", label: "Creativity" },
];

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function SeriesSection({
  series,
  maxItems = 6,
  archiveHref = "/series",
}: SeriesSectionProps) {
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

  const filtered = useMemo(() => {
    const list =
      activeTab === "all" ? series : series.filter((s) => s.category === activeTab);
    return list.slice(0, maxItems);
  }, [series, activeTab, maxItems]);

  return (
    <section
      id="series"
      className={styles.section}
      aria-labelledby="series-section-heading"
    >
      <div className={styles.rail}>
        <div className={styles.headerRow}>
          <div>
            <span className={`${styles.eyebrow} font-mono`}>SERIES</span>
            <SplitText
              id="series-section-heading"
              as="h2"
              text="Series"
              className={`${styles.sectionTitle} font-display`}
              inView
            />
          </div>

          <div className={styles.headerRight}>
            <div className={styles.tabs} role="tablist" aria-label="Filter series">
              {TABS.map((t) => {
                const isActive = t.key === activeTab;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(t.key)}
                    className={`${styles.tab} font-mono ${isActive ? styles.tabActive : ""}`}
                  >
                    <span>{t.label}</span>
                    <span className={styles.tabCount}>{counts[t.key]}</span>
                  </button>
                );
              })}
            </div>

            <Link href={archiveHref} className={`${styles.viewAll} font-mono`}>
              <span>View all</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />

        {filtered.length === 0 ? (
          <div className={`${styles.emptyCell} font-mono`} role="status">
            No series available in this category yet.
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              className={styles.cardsGrid}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {filtered.map((item) => (
                <article key={item.id} className={styles.card}>
                  <Link href={`/series/${item.slug}`} className={styles.cardLink}>
                    <div className={styles.cardTop}>
                      <span className={`${styles.badgeCategory} font-mono`}>
                        {item.category}
                      </span>
                      <span className={`${styles.badgeStatus} font-mono`}>
                        {item.status}
                      </span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                      <h3 className={`${styles.cardTitle} font-display`}>{item.title}</h3>
                      <p className={styles.cardExcerpt}>{item.description}</p>
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={`${styles.cardMeta} font-mono`}>
                        <Layers size={12} aria-hidden="true" />
                        <span>
                          {item.totalParts} {item.totalParts === 1 ? "part" : "parts"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(item.updatedAt)}</span>
                      </span>
                      <ArrowRight
                        size={15}
                        className={styles.cardArrow}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
