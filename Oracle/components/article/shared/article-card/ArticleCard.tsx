"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Layers } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { ArticleSeriesBadge, PostTranslationVariant } from "@/types/post";
import styles from "./ArticleCard.module.css";

export type ArticleCategory = "development" | "creativity";
export type ArticleStatus =
  | "active"
  | "ongoing"
  | "resolved"
  | "archived"
  | "critical";

export interface ArticleCardProps {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  status?: ArticleStatus;
  date: string;
  readTime: string;
  tags?: string[];
  featured?: boolean;
  imageUrl?: string | null;
  series?: ArticleSeriesBadge | null;
  translations?: PostTranslationVariant[];
}

export function ArticleCard({
  slug,
  title,
  excerpt,
  category,
  date,
  readTime,
  imageUrl,
  series,
  translations,
}: ArticleCardProps) {
  const { t } = useOracleTranslation();

  const categoryLabel =
    category === "development"
      ? t.articles.categoryDevelopment
      : t.articles.categoryCreativity;

  return (
    <Link href={`/articles/${slug}`} className={styles.card}>
      {/* Background: thumbnail (35-45% opacity) or subtle grid pattern */}
      {imageUrl ? (
        <div className={styles.mediaLayer} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={t.articles.noThumbnailAlt}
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
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <line
            x1="0"
            y1="0.5"
            x2="15.5"
            y2="16"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
        <span className={styles.strokeRight} />
      </span>

      <div className={styles.content}>
        <div className={styles.topRow}>
          <span
            className={`${styles.categoryLabel} ${
              category === "development" ? styles.catDev : styles.catCrea
            } font-mono`}
          >
            {categoryLabel}
          </span>

          {series && (
            <span className={`${styles.seriesBadge} font-mono`}>
              <Layers size={11} aria-hidden="true" />
              <span className={styles.seriesTitle}>{series.title}</span>
              <span className={styles.seriesPart}>
                {t.articles.seriesPartPrefix} {series.order}/{series.totalParts}
              </span>
            </span>
          )}

          {translations && translations.length > 1 && (
            <span className={styles.langBadges} aria-label="Tersedia dalam beberapa bahasa">
              {translations.map((v) => (
                <span key={v.language} className={`${styles.langBadge} font-mono`}>
                  {v.language}
                </span>
              ))}
            </span>
          )}
        </div>

        <h3 className={`${styles.title} font-display`}>{title}</h3>
        <p className={styles.excerpt}>{excerpt}</p>

        <div className={styles.footer}>
          <div className={`${styles.meta} font-mono`}>
            <time>{date}</time>
            <span className={styles.metaSep} aria-hidden="true">
              /
            </span>
            <span className={styles.readTime}>
              <Clock size={12} aria-hidden="true" />
              <span>{readTime}</span>
            </span>
          </div>

          <ArrowUpRight size={16} className={styles.arrow} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
