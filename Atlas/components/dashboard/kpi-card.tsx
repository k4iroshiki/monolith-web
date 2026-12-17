'use client';

import Link from 'next/link';
import { DashCard } from './dash-card';
import { WidgetBody } from './widget-body';
import styles from './dashboard.module.css';

interface KpiCardProps {
  title: string;
  tag?: string;
  value: number | null;
  error?: string | null;
  accent?: boolean;
  className?: string;
  spark?: number[];
  sparkLabel?: string;
  footnote?: string;
  href?: string;
  linkLabel?: string;
}

function sparkPoints(values: number[]): string {
  const max = Math.max(...values, 1);
  return values
    .map((v, i) => {
      const x = values.length > 1 ? (i / (values.length - 1)) * 100 : 0;
      const y = 22 - (v / max) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function KpiCard({
  title,
  tag,
  value,
  error,
  accent,
  className,
  spark,
  sparkLabel,
  footnote,
  href,
  linkLabel,
}: KpiCardProps) {
  return (
    <DashCard title={title} tag={tag} accent={accent} className={className}>
      <WidgetBody
        error={error ?? undefined}
        isEmpty={value === null && !error}
        skeleton={<><div className={styles.skelMetric} /><div className={styles.skelLine} /></>}
        emptyText="No data for this metric"
      >
        <p className={styles.metricValue}>{value}</p>
        {spark && spark.length > 1 && (
          <svg
            className={styles.spark}
            viewBox="0 0 100 24"
            preserveAspectRatio="none"
            role="img"
            aria-label={sparkLabel ?? `${title} trend`}
          >
            <polyline
              className={styles.sparkLine}
              points={sparkPoints(spark)}
              fill="none"
            />
          </svg>
        )}
        {footnote && <p className={styles.metricNote}>{footnote}</p>}
        {href && (
          <Link href={href} className={styles.textLink}>
            {linkLabel ?? 'Open list'}
          </Link>
        )}
      </WidgetBody>
    </DashCard>
  );
}
