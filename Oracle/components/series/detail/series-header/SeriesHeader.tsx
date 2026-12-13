"use client";

import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import { SeriesMeta } from "../../shared/series-meta/SeriesMeta";
import styles from "./SeriesHeader.module.css";

interface SeriesHeaderProps {
  title: string;
  description: string;
  category: string;
  coverImage?: string | null;
  totalParts: number;
  updatedAt: string;
  firstPartSlug?: string | null;
}

export function SeriesHeader({
  title,
  description,
  category,
  coverImage,
  totalParts,
  updatedAt,
  firstPartSlug,
}: SeriesHeaderProps) {
  const { t } = useOracleTranslation();

  const isDev = category.toUpperCase() === "DEVELOPMENT";
  const categorySlug = isDev ? "development" : "creativity";
  const categoryLabel = isDev
    ? t.articles.categoryDevelopment
    : t.articles.categoryCreativity;

  return (
    <header className={styles.header} aria-labelledby="series-detail-heading">
      <div className={styles.rail}>
        <div className={styles.grid}>
          {/* Sel kiri: breadcrumb, kategori, judul, deskripsi, tombol Mulai dari bagian 1 */}
          <div className={styles.leftCell}>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <ol className={`${styles.breadcrumbList} font-mono`}>
                <li>
                  <Link href="/" className={styles.breadcrumbLink}>
                    {t.seriesPage.breadcrumbHome}
                  </Link>
                </li>
                <li className={styles.breadcrumbSep} aria-hidden="true">
                  <ChevronRight size={12} />
                </li>
                <li>
                  <Link href="/series" className={styles.breadcrumbLink}>
                    {t.seriesPage.breadcrumbSeries}
                  </Link>
                </li>
                <li className={styles.breadcrumbSep} aria-hidden="true">
                  <ChevronRight size={12} />
                </li>
                <li>
                  <span className={styles.breadcrumbCurrent} aria-current="page">
                    {title}
                  </span>
                </li>
              </ol>
            </nav>

            <div className={styles.titleBlock}>
              <Link
                href={`/series?category=${categorySlug}`}
                className={`${styles.categoryBadge} ${
                  isDev ? styles.catDev : styles.catCrea
                } font-mono`}
              >
                {categoryLabel}
              </Link>

              <SplitText
                id="series-detail-heading"
                as="h1"
                text={title}
                className={`${styles.title} font-display`}
                delay={0.05}
              />

              <p className={styles.description}>{description}</p>
            </div>

            {firstPartSlug && (
              <div className={styles.actions}>
                <Link
                  href={`/articles/${firstPartSlug}`}
                  className={`${styles.startBtn} font-mono`}
                >
                  <span>{t.seriesPage.startFromPartOne}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            className={styles.verticalDivider}
          />

          {/* Sel kanan: cover, jumlah bagian, tanggal update */}
          <div className={styles.rightCell}>
            <div className={styles.coverFrame}>
              {coverImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt={title}
                    className={styles.coverImage}
                  />
                  <div className={styles.coverScrim} aria-hidden="true" />
                </>
              ) : (
                <div className={styles.coverFallback} aria-hidden="true" />
              )}
            </div>

            <SeriesMeta totalParts={totalParts} updatedAt={updatedAt} />
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.14} />
      </div>
    </header>
  );
}
