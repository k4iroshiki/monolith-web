import type { ReactNode } from 'react';
import styles from './dashboard.module.css';

interface DashCardProps {
  id?: string;
  title: string;
  tag?: string;
  accent?: boolean;
  className?: string;
  children: ReactNode;
}

export function DashCard({ id, title, tag, accent, className, children }: DashCardProps) {
  const headingId = id ?? `card-${title.toLowerCase().replace(/\s+/g, '-')}`;
  const classes = [styles.card, accent && styles.cardAccent, className]
    .filter(Boolean)
    .join(' ');
  return (
    <section id={id} className={classes} aria-labelledby={headingId}>
      <header className={styles.cardHeader}>
        <h2 id={headingId} className={styles.cardTitle}>{title}</h2>
        {tag && <span className={styles.cardTag}>{tag}</span>}
      </header>
      {children}
    </section>
  );
}
