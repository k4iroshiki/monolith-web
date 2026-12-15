"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Colophon.module.css";

export interface ColophonStats {
  totalArticles: number | null;
  totalSeries: number | null;
  totalTopics: number | null;
  firstPublishedDate: string | null;
  hasError?: boolean;
}

interface ColophonProps {
  stats: ColophonStats;
}

function MonoCounter({
  target,
  unavailableLabel,
}: {
  target: number | null;
  unavailableLabel: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(target ?? 0);

  useEffect(() => {
    if (target === null || prefersReduced || !inView) {
      setDisplay(target ?? 0);
      return;
    }

    if (target === 0) {
      setDisplay(0);
      return;
    }

    let rafId = 0;
    const duration = 550;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, prefersReduced, target]);

  return (
    <span ref={ref} className={`${styles.metricValue} font-mono`}>
      {target === null ? unavailableLabel : display}
    </span>
  );
}

export function Colophon({ stats }: ColophonProps) {
  const { t } = useOracleTranslation();
  const c = t.aboutPage.colophon;

  const specsWithDate = [
    ...c.specs,
    {
      key: c.establishedKey,
      value: stats.firstPublishedDate ?? c.establishedUnavailable,
    },
  ];

  const metrics = [
    { key: "articles", label: c.metrics.articles, value: stats.totalArticles },
    { key: "series", label: c.metrics.series, value: stats.totalSeries },
    { key: "topics", label: c.metrics.topics, value: stats.totalTopics },
  ] as const;

  return (
    <section id="colophon" className={styles.section} aria-labelledby="colophon-heading">
      <div className={styles.rail}>
        <div className={styles.headerCell}>
          <div className={`${styles.sectionMeta} font-mono`}>
            <span className={styles.sectionNumber}>{c.sectionNumber}</span>
            <span className={styles.sectionLabel}>{c.label}</span>
          </div>
          <h2 id="colophon-heading" className={`${styles.heading} font-display`}>
            {c.heading}
          </h2>
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.grid}>
          {/* Left: Technical & Editorial Specs */}
          <div className={styles.specsCell}>
            <span className={`${styles.subLabel} font-mono`}>{c.specsLabel}</span>
            <dl className={`${styles.specsList} font-mono`}>
              {specsWithDate.map((item) => {
                const parts = item.value.split(" / ");
                return (
                  <div key={item.key} className={styles.specRow}>
                    <dt className={styles.specKey}>{item.key}</dt>
                    <dd className={styles.specValue}>
                      {parts.length > 1 ? (
                        <span className={styles.specParts}>
                          {parts.map((part, idx) => (
                            <span key={part} className={styles.specPart}>
                              {part}
                              {idx < parts.length - 1 && (
                                <span className={styles.specSep} aria-hidden="true">
                                  /
                                </span>
                              )}
                            </span>
                          ))}
                        </span>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            className={styles.verticalDivider}
          />

          {/* Right: Live Archive Counters */}
          <div className={styles.metricsCell}>
            <div className={styles.metricsHeader}>
              <span className={`${styles.subLabel} font-mono`}>{c.metricsLabel}</span>
              {stats.hasError && (
                <span className={`${styles.errorTag} font-mono`} role="status">
                  {c.statsUnavailable}
                </span>
              )}
            </div>

            <div className={styles.metricsGrid}>
              {metrics.map((metric) => (
                <div key={metric.key} className={styles.metricCard}>
                  <MonoCounter
                    target={metric.value}
                    unavailableLabel={t.aboutPage.pillars.unavailableLabel}
                  />
                  <span className={`${styles.metricLabel} font-mono`}>
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
