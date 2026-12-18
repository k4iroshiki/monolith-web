'use client';

import Link from 'next/link';
import { DashCard } from './dash-card';
import { WidgetBody } from './widget-body';
import styles from './dashboard.module.css';

export interface ActionItem {
  id: string;
  label: string;
  count: number | null;
  href: string;
}

interface ActionPanelProps {
  className?: string;
  index?: number;
  items: ActionItem[];
  error?: string | null;
  partialError?: boolean;
}

export function ActionPanel({ className, index = 5, items, error, partialError }: ActionPanelProps) {
  const pendingTotal = items.reduce((acc, item) => acc + (item.count ?? 0), 0);
  return (
    <DashCard
      title="Needs attention"
      tag="queue"
      accent={pendingTotal > 0}
      index={index}
      className={className}
    >
      <WidgetBody
        error={error ?? undefined}
        isEmpty={items.length === 0}
        skeleton={
          <>
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
            <div className={styles.skelRow} />
          </>
        }
        emptyText="No tracked queues"
      >
        <ul className={styles.actionList} role="list">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className={styles.actionRow}>
                <span className={styles.actionLabel}>{item.label}</span>
                <span className={`${styles.actionCount} ${item.count ? styles.actionCountHot : ''}`}>
                  {item.count === null ? '-' : item.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {partialError && (
          <p className={styles.partialError} role="status">
            Some counts could not be loaded.
          </p>
        )}
      </WidgetBody>
    </DashCard>
  );
}
