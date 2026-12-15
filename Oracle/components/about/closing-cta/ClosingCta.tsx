"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./ClosingCta.module.css";

export interface LatestArticlePreview {
  title: string;
  slug: string;
  date: string;
  coverImage: string | null;
}

interface ClosingCtaProps {
  latestArticle: LatestArticlePreview | null;
}

const DARK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iIzExMTExMSIvPjwvc3ZnPg==";

export function ClosingCta({ latestArticle }: ClosingCtaProps) {
  const { t } = useOracleTranslation();
  const c = t.aboutPage.closing;

  const latestHref = latestArticle?.slug ? `/articles/${latestArticle.slug}` : "/articles";

  return (
    <section id="closing-cta" className={styles.section} aria-labelledby="closing-heading">
      <div className={styles.rail}>
        {/* Background: latest article cover or aurora token gradient */}
        <div className={styles.backdrop} aria-hidden="true">
          {latestArticle?.coverImage ? (
            <Image
              src={latestArticle.coverImage}
              alt=""
              fill
              sizes="(max-width: 1440px) 100vw, 1440px"
              placeholder="blur"
              blurDataURL={DARK_BLUR_DATA_URL}
              className={styles.coverImage}
            />
          ) : (
            <div className={styles.auroraFallback} />
          )}
          <div className={styles.scrim} />
        </div>

        <div className={styles.grid}>
          {/* Left: Big heading + latest article metadata */}
          <div className={styles.leftColumn}>
            <div className={styles.copy}>
              <span className={`${styles.eyebrow} font-mono`}>{c.label}</span>
              <h2 id="closing-heading" className={`${styles.heading} font-display`}>
                {c.heading}
              </h2>
            </div>

            {latestArticle && (
              <div className={styles.latestMetaBox}>
                <span className={`${styles.latestBadge} font-mono`}>
                  {c.latestArticleLabel}
                </span>
                <p className={`${styles.latestTitle} font-display`}>
                  {latestArticle.title}
                </p>
                <time className={`${styles.latestDate} font-mono`}>
                  {latestArticle.date}
                </time>
              </div>
            )}
          </div>

          {/* Right: Vertically stacked large arrow rows */}
          <nav className={styles.actionsColumn} aria-label={c.label}>
            <Link href={latestHref} className={styles.actionRow}>
              <span className={styles.actionLabel}>{c.readLatestArticle}</span>
              <ArrowRight size={20} className={styles.actionIcon} aria-hidden="true" />
            </Link>
            <Link href="/series" className={styles.actionRow}>
              <span className={styles.actionLabel}>{c.viewSeries}</span>
              <ArrowRight size={20} className={styles.actionIcon} aria-hidden="true" />
            </Link>
            <a
              href={t.aboutPage.author.aetherHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionRow}
            >
              <span className={styles.actionLabel}>{c.visitAether}</span>
              <ArrowUpRight size={20} className={styles.actionIcon} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
