'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { DashCard } from './dash-card';
import { WidgetBody } from './widget-body';
import { Reveal } from '@/components/motion/Reveal';
import { useDashboardMotion } from '@/components/motion/DashboardMotionProvider';
import { MOTION } from '@/components/motion/tokens';
import styles from './dashboard.module.css';

interface KpiCardProps {
  title: string;
  tag?: string;
  value: number | null;
  error?: string | null;
  accent?: boolean;
  index?: number;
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
  index = 0,
  className,
  spark,
  sparkLabel,
  footnote,
  href,
  linkLabel,
}: KpiCardProps) {
  const { isInitialLoad } = useDashboardMotion();
  const prefersReduced = useReducedMotion();
  const contentDelay = isInitialLoad
    ? 0.38 + index * MOTION.stagger.card
    : 0.1 + index * 0.04;

  return (
    <DashCard title={title} tag={tag} accent={accent} index={index} className={className}>
      <WidgetBody
        error={error ?? undefined}
        isEmpty={value === null && !error}
        skeleton={<><div className={styles.skelMetric} /><div className={styles.skelLine} /></>}
        emptyText="No data for this metric"
      >
        <Reveal delay={contentDelay} duration={MOTION.duration.base} y={4}>
          <p className={styles.metricValue}>{value}</p>
        </Reveal>
        {spark && spark.length > 1 && (
          <svg
            className={styles.spark}
            viewBox="0 0 100 24"
            preserveAspectRatio="none"
            role="img"
            aria-label={sparkLabel ?? `${title} trend`}
          >
            <motion.polyline
              className={styles.sparkLine}
              points={sparkPoints(spark)}
              fill="none"
              pathLength={1}
              initial={prefersReduced ? false : { strokeDasharray: 1, strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{
                duration: MOTION.duration.slow,
                delay: contentDelay + 0.06,
                ease: MOTION.ease.outExpo,
              }}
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
