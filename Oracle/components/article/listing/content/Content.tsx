import React from 'react';
import styles from './Content.module.css';

export interface ListingContentProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
}

export function Content({ children, sidebar }: ListingContentProps) {
  return (
    <div className={styles.layout}>
      <main className={styles.main}>
        {children}
      </main>
      <aside className={styles.sidebar}>
        <div className={styles.sticky}>
          {sidebar}
        </div>
      </aside>
    </div>
  );
}
