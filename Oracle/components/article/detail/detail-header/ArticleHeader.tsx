"use client";

import Link from "next/link";
import { Calendar, ChevronRight, Clock, Layers } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import {
  CategoryDecoration,
  resolveDecorationVariant,
} from "./CategoryDecoration";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { PostSeriesContext, PostTag } from "@/types/post";
import styles from "./ArticleHeader.module.css";

interface ArticleHeaderProps {
  title: string;
  excerpt: string;
  category: string;
  date: string;
  isoDate: string;
  readTime: string;
  coverImage?: string | null;
  tags?: PostTag[];
  series?: PostSeriesContext | null;
}

export function ArticleHeader({
  title,
  excerpt,
  category,
  date,
  isoDate,
  readTime,
  coverImage,
  tags = [],
  series,
}: ArticleHeaderProps) {
  const { t } = useOracleTranslation();

  const isDev = category.toUpperCase() === "DEVELOPMENT";
  const categorySlug = isDev ? "development" : "creativity";
  const categoryLabel = isDev
    ? t.articles.categoryDevelopment
    : t.articles.categoryCreativity;

  const seriesPosition = series
    ? t.articleDetail.seriesPartOf
        .replace("{current}", String(series.currentOrder))
        .replace("{total}", String(series.totalParts))
    : null;

  return (
    <header className={styles.header} aria-labelledby="article-detail-heading">
      <div className={styles.rail}>
        <div className={styles.grid}>
          {/* Sel kiri: breadcrumb, judul (max 3 baris), ringkasan, tag */}
          <div className={styles.leftCell}>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <ol className={`${styles.breadcrumbList} font-mono`}>
                <li>
                  <Link href="/" className={styles.breadcrumbLink}>
                    {t.articleDetail.breadcrumbHome}
                  </Link>
                </li>
                <li className={styles.breadcrumbSep} aria-hidden="true">
                  <ChevronRight size={12} />
                </li>
                <li>
                  <Link href="/articles" className={styles.breadcrumbLink}>
                    {t.articleDetail.breadcrumbArticles}
                  </Link>
                </li>
                <li className={styles.breadcrumbSep} aria-hidden="true">
                  <ChevronRight size={12} />
                </li>
                <li>
                  <Link
                    href={`/articles?category=${categorySlug}`}
                    className={styles.breadcrumbCurrent}
                  >
                    {categoryLabel}
                  </Link>
                </li>
              </ol>
            </nav>

            <div className={styles.titleBlock}>
              <SplitText
                id="article-detail-heading"
                as="h1"
                text={title}
                className={`${styles.title} font-display`}
                delay={0.05}
              />
              {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
            </div>

            {tags.length > 0 && (
              <div className={styles.tagRow}>
                {tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/articles?tags=${encodeURIComponent(tag.slug)}`}
                    className={`${styles.tag} font-mono`}
                  >
                    #{tag.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            className={styles.verticalDivider}
          />

          {/* Sel kanan: dekorasi kategori + tanggal, waktu baca, posisi series */}
          <div className={styles.rightCell}>
            <CategoryDecoration variant={resolveDecorationVariant(category)} />
            <dl className={styles.metaGrid}>
              <div className={styles.metaRow}>
                <dt className={`${styles.metaLabel} font-mono`}>
                  <Calendar size={12} aria-hidden="true" />
                  <span>{t.articleDetail.publishedLabel}</span>
                </dt>
                <dd className={`${styles.metaValue} font-mono`}>
                  <time dateTime={isoDate}>{date}</time>
                </dd>
              </div>

              <div className={styles.metaRow}>
                <dt className={`${styles.metaLabel} font-mono`}>
                  <Clock size={12} aria-hidden="true" />
                  <span>{t.articleDetail.readTimeLabel}</span>
                </dt>
                <dd className={`${styles.metaValue} font-mono`}>{readTime}</dd>
              </div>

              {series && seriesPosition && (
                <div className={styles.metaRow}>
                  <dt className={`${styles.metaLabel} font-mono`}>
                    <Layers size={12} aria-hidden="true" />
                    <span>{t.articleDetail.seriesPositionLabel}</span>
                  </dt>
                  <dd className={`${styles.metaValue} font-mono`}>
                    <Link
                      href={`/series/${series.slug}`}
                      className={styles.seriesLink}
                    >
                      {seriesPosition}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.12} />

        {/* Cover lebar penuh dalam grid dengan chamfer di sudut kanan atas */}
        {coverImage && (
          <>
            <div className={styles.coverSection}>
              <div className={styles.coverFrame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt={title}
                  className={styles.coverImage}
                />
                <div className={styles.coverScrim} aria-hidden="true" />
              </div>
            </div>
            <GridLine orientation="horizontal" origin="left" delay={0.16} />
          </>
        )}
      </div>
    </header>
  );
}
