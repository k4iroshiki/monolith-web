"use client";

import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { SeriesPartPreview } from "@/lib/api/series";
import styles from "./SeriesCard.module.css";

type SeriesCategory = "development" | "creativity";

export interface SeriesCardProps {
  slug: string;
  title: string;
  description: string;
  category: SeriesCategory;
  totalParts: number;
  coverImage?: string | null;
  updatedAt: string;
  parts?: SeriesPartPreview[];
}

const MAX_VISIBLE_NODES = 4;

export function SeriesCard({
  slug,
  title,
  description,
  category,
  totalParts,
  coverImage,
  updatedAt,
  parts = [],
}: SeriesCardProps) {
  const { t } = useOracleTranslation();

  const categoryLabel =
    category === "development"
      ? t.articles.categoryDevelopment
      : t.articles.categoryCreativity;

  const partLabel =
    totalParts === 1
      ? t.seriesPage.partSingular
      : t.seriesPage.partPlural;

  const visibleParts = parts.slice(0, MAX_VISIBLE_NODES);
  const extraCount = Math.max(0, parts.length - MAX_VISIBLE_NODES);

  return (
    <Link href={`/series/${slug}`} className={styles.card}>
      {/* Background: cover faded at right, or subtle grid */}
      {coverImage ? (
        <div className={styles.mediaLayer} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt=""
            className={styles.mediaImg}
            loading="lazy"
          />
          <div className={styles.mediaScrim} />
        </div>
      ) : (
        <div className={styles.gridFallback} aria-hidden="true" />
      )}

      {/* Hover/focus 1px blue stroke from top-right chamfer fading to half card */}
      <span className={styles.hoverStroke} aria-hidden="true">
        <span className={styles.strokeTop} />
        <svg
          className={styles.strokeChamfer}
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
        >
          <line
            x1="0"
            y1="0.5"
            x2="17.5"
            y2="18"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
        <span className={styles.strokeRight} />
      </span>

      <div className={styles.content}>
        <div className={styles.topRow}>
          <div className={styles.metaLeft}>
            <span
              className={`${styles.categoryLabel} ${
                category === "development" ? styles.catDev : styles.catCrea
              } font-mono`}
            >
              {categoryLabel}
            </span>

            <span className={`${styles.partsBadge} font-mono`}>
              <Layers size={12} aria-hidden="true" />
              <span>
                {totalParts} {partLabel}
              </span>
            </span>
          </div>

          <div className={styles.metaRight}>
            <span className={`${styles.updatedDate} font-mono`}>
              {updatedAt}
            </span>
            <ArrowUpRight
              size={16}
              className={styles.arrow}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className={styles.bodyBlock}>
          <h2 className={`${styles.title} font-display`}>{title}</h2>
          <p className={styles.description}>{description}</p>
        </div>

        {/* Node path showing ordered part titles (max 4 + "+N") */}
        {visibleParts.length > 0 && (
          <div className={styles.nodeTrack}>
            <ol className={styles.nodeList}>
              {visibleParts.map((part) => (
                <li key={part.slug} className={styles.nodeItem}>
                  <span className={styles.nodeDot} aria-hidden="true" />
                  <span className={`${styles.nodeOrder} font-mono`}>
                    {String(part.order).padStart(2, "0")}
                  </span>
                  <span className={styles.nodeTitle}>{part.title}</span>
                </li>
              ))}
              {extraCount > 0 && (
                <li className={`${styles.nodeExtra} font-mono`}>
                  +{extraCount}
                </li>
              )}
            </ol>
          </div>
        )}
      </div>
    </Link>
  );
}
