'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import styles from './dashboard.module.css';

interface WidgetBodyProps {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  skeleton: ReactNode;
  emptyText?: string;
  emptyHint?: string;
  children: ReactNode;
}

export function WidgetBody({
  isLoading,
  error,
  isEmpty,
  skeleton,
  emptyText = 'No data yet',
  emptyHint,
  children,
}: WidgetBodyProps) {
  const router = useRouter();

  if (isLoading) {
    return <div className={styles.body} aria-busy="true">{skeleton}</div>;
  }
  if (error) {
    return (
      <div className={`${styles.body} ${styles.stateBox}`} role="alert">
        <p className={styles.stateText}>{error}</p>
        <button
          type="button"
          className={styles.retryButton}
          onClick={() => router.refresh()}
        >
          [ TRY AGAIN ]
        </button>
      </div>
    );
  }
  if (isEmpty) {
    return (
      <div className={`${styles.body} ${styles.stateBox}`}>
        <p className={styles.stateText}>{emptyText}</p>
        {emptyHint && <p className={styles.stateHint}>{emptyHint}</p>}
      </div>
    );
  }
  return <div className={styles.body}>{children}</div>;
}
