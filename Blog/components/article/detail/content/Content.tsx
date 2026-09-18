import React from 'react';
import styles from './Content.module.css';

interface DetailContentProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export function Content({ children, sidebar }: DetailContentProps) {
  return (
    <div className={styles.layout}>
      {sidebar && (
        <aside className={styles.sidebar}>
          {sidebar}
        </aside>
      )}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
