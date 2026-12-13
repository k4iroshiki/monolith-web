"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Layers } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { EmptyState } from "@/components/article/listing/empty-state/EmptyState";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./PartList.module.css";

export interface SeriesPartItemData {
  id: string;
  order: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  coverImage?: string | null;
  readTime?: string;
}

interface PartListProps {
  totalParts: number;
  parts: SeriesPartItemData[];
}

export function PartList({ totalParts, parts }: PartListProps) {
  const { t } = useOracleTranslation();
  const partLabel =
    totalParts === 1
      ? t.seriesPage.partSingular
      : t.seriesPage.partPlural;

  return (
    <section className={styles.section} aria-labelledby="series-parts-heading">
      <div className={styles.rail}>
        <div className={styles.headerRow}>
          <h2 id="series-parts-heading" className={`${styles.heading} font-display`}>
            {t.seriesPage.playlistHeading}
          </h2>
          <span className={`${styles.count} font-mono`}>
            {String(totalParts).padStart(2, "0")} {partLabel}
          </span>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.08} />

        {parts.length === 0 ? (
          <div className={styles.emptyWrapper}>
            <EmptyState
              title={t.seriesPage.playlistEmpty}
              message=""
              icon={<Layers size={32} aria-hidden="true" />}
            />
          </div>
        ) : (
          <div className={styles.pathContainer}>
            {/* Vertical connecting reading path line drawn on viewport entry */}
            <GridLine
              orientation="vertical"
              origin="top"
              delay={0.12}
              duration={0.75}
              className={styles.pathLine}
            />

            <ol className={styles.partList}>
              {parts.map((part) => (
                <li key={part.id} className={styles.partItem}>
                  {/* Node & order number */}
                  <div className={styles.nodeColumn} aria-hidden="true">
                    <span className={styles.nodeSquare} />
                    <span className={`${styles.partOrder} font-mono`}>
                      {String(part.order).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Part card */}
                  <Link
                    href={`/articles/${part.slug}`}
                    className={styles.partCard}
                  >
                    {part.coverImage ? (
                      <div className={styles.mediaLayer} aria-hidden="true">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={part.coverImage}
                          alt=""
                          className={styles.mediaImg}
                          loading="lazy"
                        />
                        <div className={styles.mediaScrim} />
                      </div>
                    ) : (
                      <div className={styles.gridFallback} aria-hidden="true" />
                    )}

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

                    <div className={styles.partContent}>
                      <div className={styles.partTop}>
                        <h3 className={`${styles.partTitle} font-display`}>
                          {part.title}
                        </h3>
                        <ArrowUpRight
                          size={16}
                          className={styles.partArrow}
                          aria-hidden="true"
                        />
                      </div>

                      <p className={styles.partExcerpt}>{part.excerpt}</p>

                      <div className={`${styles.partMeta} font-mono`}>
                        <time>{part.date}</time>
                        {part.readTime && (
                          <>
                            <span className={styles.metaSep} aria-hidden="true">
                              /
                            </span>
                            <span className={styles.readTime}>
                              <Clock size={12} aria-hidden="true" />
                              <span>{part.readTime}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
