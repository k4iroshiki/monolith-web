"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ExternalLink, Layers, Link2 } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import type { PostResource, PostSeriesContext } from "@/types/post";
import styles from "./Content.module.css";

interface DetailSidebarProps {
  series?: PostSeriesContext | null;
  resources?: PostResource[];
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function DetailSidebar({ series, resources = [] }: DetailSidebarProps) {
  const { t } = useOracleTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  return (
    <div className={styles.rightSidebarInner}>
      {/* Copy article link */}
      <button
        type="button"
        onClick={handleCopyLink}
        className={`${styles.copyLinkBtn} font-mono`}
      >
        {copied ? (
          <Check size={14} className={styles.copySuccessIcon} aria-hidden="true" />
        ) : (
          <Link2 size={14} aria-hidden="true" />
        )}
        <span>{copied ? t.articleDetail.linkCopied : t.articleDetail.copyLink}</span>
      </button>

      {/* Series quick info */}
      {series && (
        <section className={styles.sideBlock} aria-labelledby="side-series-heading">
          <div className={styles.sideHeader}>
            <Layers size={13} className={styles.sideIcon} aria-hidden="true" />
            <h2 id="side-series-heading" className={`${styles.sideHeading} font-mono`}>
              {t.articleDetail.sidebarSeriesHeading}
            </h2>
          </div>

          <p className={`${styles.sideSeriesTitle} font-display`}>{series.title}</p>
          <p className={`${styles.sideSeriesMeta} font-mono`}>
            {t.articleDetail.seriesPartOf
              .replace("{current}", String(series.currentOrder))
              .replace("{total}", String(series.totalParts))}
          </p>

          <Link href={`/series/${series.slug}`} className={`${styles.sideAction} font-mono`}>
            <span>{t.articleDetail.sidebarViewSeries}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </section>
      )}

      {/* Resources quick list */}
      {resources.length > 0 && (
        <section className={styles.sideBlock} aria-labelledby="side-resources-heading">
          <div className={styles.sideHeader}>
            <h2 id="side-resources-heading" className={`${styles.sideHeading} font-mono`}>
              {t.articleDetail.resourcesHeading}
            </h2>
            <span className={`${styles.sideCount} font-mono`}>{resources.length}</span>
          </div>

          <ul className={styles.sideResourceList}>
            {resources.map((resource, idx) => (
              <li key={idx}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.sideResourceLink}
                >
                  <span className={styles.sideResourceLabel}>
                    {resource.description || resource.type.replace(/_/g, " ")}
                  </span>
                  <span className={`${styles.sideResourceHost} font-mono`}>
                    <span>{getHostname(resource.url)}</span>
                    <ExternalLink size={11} aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
