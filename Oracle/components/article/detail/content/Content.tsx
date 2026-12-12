import React from 'react';
import styles from './Content.module.css';

interface DetailContentProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export function Content({ children, sidebar }: DetailContentProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.layout}>
        {/* Sidebar TOC — kiri, sticky */}
        {sidebar && (
          <aside className={styles.sidebar} aria-label="Table of contents">
            {sidebar}
          </aside>
        )}

        {/* Konten utama artikel */}
        <article className={styles.main}>
          {children}
        </article>
      </div>
    </div>
  );
}
