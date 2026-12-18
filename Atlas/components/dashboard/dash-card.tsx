'use client';

import type { ReactNode } from 'react';
import { DrawBorder } from '@/components/motion/DrawBorder';
import { Reveal } from '@/components/motion/Reveal';
import { useDashboardMotion } from '@/components/motion/DashboardMotionProvider';
import { MOTION } from '@/components/motion/tokens';
import styles from './dashboard.module.css';

interface DashCardProps {
  id?: string;
  title: string;
  tag?: string;
  accent?: boolean;
  index?: number;
  className?: string;
  children: ReactNode;
}

export function DashCard({
  id,
  title,
  tag,
  accent,
  index = 0,
  className,
  children,
}: DashCardProps) {
  const { isInitialLoad } = useDashboardMotion();
  const headingId = id ?? `card-${title.toLowerCase().replace(/\s+/g, '-')}`;
  const classes = [styles.card, accent && styles.cardAccent, className]
    .filter(Boolean)
    .join(' ');

  const cardDelay = isInitialLoad
    ? 0.28 + index * MOTION.stagger.card
    : Math.min(index * 0.04, 0.25);
  const borderDuration = isInitialLoad ? 0.35 : MOTION.duration.base;

  return (
    <section id={id} className={classes} aria-labelledby={headingId}>
      <DrawBorder delay={cardDelay} duration={borderDuration} radius={0} />
      <Reveal delay={cardDelay + 0.06} duration={MOTION.duration.base} y={6}>
        <header className={styles.cardHeader}>
          <h2 id={headingId} className={styles.cardTitle}>{title}</h2>
          {tag && <span className={styles.cardTag}>{tag}</span>}
        </header>
      </Reveal>
      <Reveal delay={cardDelay + 0.1} duration={MOTION.duration.base} y={6}>
        {children}
      </Reveal>
    </section>
  );
}
