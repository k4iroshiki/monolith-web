"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, Layers, List } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { PostSeriesContext } from "@/types/post";
import styles from "./SeriesNavigation.module.css";

interface SeriesNavigationProps {
  series: PostSeriesContext;
  currentSlug: string;
}

export function SeriesNavigation({
  series,
  currentSlug,
}: SeriesNavigationProps) {
  const { t } = useOracleTranslation();
  const [open, setOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const partLabel = t.articleDetail.seriesPartOf
    .replace("{current}", String(series.currentOrder))
    .replace("{total}", String(series.totalParts));

  const partList = (
    <ol id="series-part-list" className={styles.partList}>
      {series.parts.map((part) => {
        const isCurrent = part.slug === currentSlug;
        return (
          <li key={part.id} className={styles.partItem}>
            {isCurrent ? (
              <span
                className={`${styles.partLink} ${styles.partCurrent}`}
                aria-current="page"
              >
                <span className={`${styles.partOrder} font-mono`}>
                  {String(part.order).padStart(2, "0")}
                </span>
                <span className={styles.partTitle}>{part.title}</span>
                <span className={`${styles.partCurrentBadge} font-mono`}>
                  {t.articleDetail.seriesReadingBadge}
                </span>
              </span>
            ) : (
              <Link href={`/articles/${part.slug}`} className={styles.partLink}>
                <span className={`${styles.partOrder} font-mono`}>
                  {String(part.order).padStart(2, "0")}
                </span>
                <span className={styles.partTitle}>{part.title}</span>
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );

  const viewAllLabel = t.articleDetail.seriesViewAllParts.replace(
    "{total}",
    String(series.totalParts),
  );

  return (
    <section
      id="series-navigation"
      className={styles.section}
      aria-label={t.articleDetail.seriesNavAria}
    >
      <div className={styles.rail}>
        <div className={styles.banner}>
          <Link href={`/series/${series.slug}`} className={styles.bannerLink}>
            <Layers size={16} className={styles.bannerIcon} aria-hidden="true" />
            <div className={styles.bannerContent}>
              <span className={`${styles.bannerLabel} font-mono`}>
                {t.articleDetail.seriesPositionLabel} — {partLabel}
              </span>
              <span className={`${styles.bannerTitle} font-display`}>
                {series.title}
              </span>
            </div>
          </Link>
        </div>

        <div className={styles.navRow}>
          {series.previousPost ? (
            <Link
              href={`/articles/${series.previousPost.slug}`}
              className={`${styles.navCard} ${styles.navPrev}`}
            >
              <span className={`${styles.navDirection} font-mono`}>
                <ChevronLeft size={14} aria-hidden="true" />
                <span>{t.articleDetail.seriesPrev}</span>
              </span>
              <span className={`${styles.navTitle} font-display`}>
                {series.previousPost.title}
              </span>
            </Link>
          ) : (
            <div className={`${styles.navCard} ${styles.navDisabled}`}>
              <span className={`${styles.navDirection} font-mono`}>
                <ChevronLeft size={14} aria-hidden="true" />
                <span>{t.articleDetail.seriesPrev}</span>
              </span>
              <span className={styles.navMuted}>
                {t.articleDetail.seriesFirstPart}
              </span>
            </div>
          )}

          {series.nextPost ? (
            <Link
              href={`/articles/${series.nextPost.slug}`}
              className={`${styles.navCard} ${styles.navNext}`}
            >
              <span className={`${styles.navDirection} font-mono`}>
                <span>{t.articleDetail.seriesNext}</span>
                <ChevronRight size={14} aria-hidden="true" />
              </span>
              <span className={`${styles.navTitle} font-display`}>
                {series.nextPost.title}
              </span>
            </Link>
          ) : (
            <div
              className={`${styles.navCard} ${styles.navNext} ${styles.navDisabled}`}
            >
              <span className={`${styles.navDirection} font-mono`}>
                <span>{t.articleDetail.seriesNext}</span>
                <ChevronRight size={14} aria-hidden="true" />
              </span>
              <span className={styles.navMuted}>
                {t.articleDetail.seriesLastPart}
              </span>
            </div>
          )}
        </div>

        <div className={styles.playlist}>
          <button
            type="button"
            className={styles.playlistSummary}
            aria-expanded={open}
            aria-controls="series-part-list"
            onClick={() => setOpen((value) => !value)}
          >
            <List size={14} aria-hidden="true" />
            <span className={`${styles.playlistSummaryText} font-mono`}>
              {viewAllLabel}
            </span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`${styles.playlistChevron} ${open ? styles.playlistChevronOpen : ""}`}
            />
          </button>
          {prefersReduced ? (
            open ? (
              partList
            ) : null
          ) : (
            <motion.div
              initial={false}
              animate={open ? { height: "auto", opacity: 1, visibility: "visible" } : { height: 0, opacity: 0, visibility: "hidden" }}
              transition={
                open
                  ? { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                  : { duration: 0.18, ease: [0.4, 0, 1, 1] }
              }
              style={{ overflow: "hidden" }}
              aria-hidden={!open}
            >
              {partList}
            </motion.div>
          )}
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.1} />
      </div>
    </section>
  );
}
