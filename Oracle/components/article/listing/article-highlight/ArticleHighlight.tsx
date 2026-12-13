"use client";

import Link from "next/link";
import { ArrowRight, Clock, Layers } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { ArticleSeriesBadge } from "@/types/post";
import type { ArticleCategory, ArticleStatus } from "../../shared/article-card/ArticleCard";
import styles from "./ArticleHighlight.module.css";

export interface ArticleHighlightProps {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  status?: ArticleStatus;
  date: string;
  readTime: string;
  tags?: string[];
  imageUrl?: string | null;
  series?: ArticleSeriesBadge | null;
}

export function ArticleHighlight({
  slug,
  title,
  excerpt,
  category,
  date,
  readTime,
  imageUrl,
  series,
}: ArticleHighlightProps) {
  const { t } = useOracleTranslation();

  const categoryLabel =
    category === "development"
      ? t.articles.categoryDevelopment
      : t.articles.categoryCreativity;

  return (
    <Link href={`/articles/${slug}`} className={styles.highlight}>
      {imageUrl ? (
        <div className={styles.mediaLayer} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={t.articles.noThumbnailAlt} className={styles.mediaImg} />
          <div className={styles.mediaScrim} />
        </div>
      ) : (
        <div className={styles.gridFallback} aria-hidden="true" />
      )}

      <span className={styles.hoverStroke} aria-hidden="true">
        <span className={styles.strokeTop} />
        <svg
          className={styles.strokeChamfer}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
        >
          <line
            x1="0"
            y1="0.5"
            x2="23.5"
            y2="24"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
        <span className={styles.strokeRight} />
      </span>

      <div className={styles.content}>
        <div className={styles.badgeRow}>
          <span className={`${styles.highlightBadge} font-mono`}>
            {t.articles.highlightBadge}
          </span>
          <span className={`${styles.categoryLabel} font-mono`}>
            {categoryLabel}
          </span>
          {series && (
            <span className={`${styles.seriesBadge} font-mono`}>
              <Layers size={11} aria-hidden="true" />
              <span>{series.title}</span>
              <span className={styles.seriesPart}>
                {t.articles.seriesPartPrefix} {series.order}/{series.totalParts}
              </span>
            </span>
          )}
        </div>

        <h2 className={`${styles.title} font-display`}>{title}</h2>
        <p className={styles.excerpt}>{excerpt}</p>

        <div className={styles.footer}>
          <div className={`${styles.meta} font-mono`}>
            <time>{date}</time>
            <span className={styles.metaSep} aria-hidden="true">
              /
            </span>
            <span className={styles.readTime}>
              <Clock size={13} aria-hidden="true" />
              <span>{readTime}</span>
            </span>
          </div>

          <span className={`${styles.readCta} font-mono`}>
            <span>{t.articles.readArticle}</span>
            <ArrowRight size={15} className={styles.arrow} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
