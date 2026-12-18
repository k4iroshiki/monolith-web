'use client';

import Link from 'next/link';
import { DashCard } from './dash-card';
import { WidgetBody } from './widget-body';
import styles from './dashboard.module.css';

export interface RecentRow {
  id: string;
  title: string;
  secondary?: string;
  meta?: string;
  href: string;
  statusLabel?: string;
  tone?: 'success' | 'warning' | 'danger' | 'neutral' | 'accent';
}

interface RecentListProps {
  title: string;
  tag?: string;
  index?: number;
  className?: string;
  rows: RecentRow[] | null;
  error?: string | null;
  emptyText?: string;
  emptyHint?: string;
}

const TONE_CLASS: Record<NonNullable<RecentRow['tone']>, string> = {
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  danger: styles.toneDanger,
  neutral: styles.toneNeutral,
  accent: styles.toneAccent,
};

export function RecentList({
  title,
  tag,
  index = 6,
  className,
  rows,
  error,
  emptyText,
  emptyHint,
}: RecentListProps) {
  return (
    <DashCard title={title} tag={tag} index={index} className={className}>
      <WidgetBody
        error={error ?? undefined}
        isEmpty={!rows || rows.length === 0}
        skeleton={
          <>
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
          </>
        }
        emptyText={emptyText ?? 'Nothing here yet'}
        emptyHint={emptyHint}
      >
        <ul className={styles.recentList} role="list">
          {(rows ?? []).map((row) => (
            <li key={row.id}>
              <Link href={row.href} className={styles.recentRow}>
                <span className={styles.recentMain}>
                  <span className={styles.recentTitle}>{row.title}</span>
                  {row.secondary && <span className={styles.recentSecondary}>{row.secondary}</span>}
                </span>
                <span className={styles.recentAside}>
                  {row.statusLabel && (
                    <span className={`${styles.badge} ${TONE_CLASS[row.tone ?? 'neutral']}`}>
                      {row.statusLabel}
                    </span>
                  )}
                  {row.meta && <span className={styles.recentMeta}>{row.meta}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </WidgetBody>
    </DashCard>
  );
}
