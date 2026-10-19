'use client';

import { motion } from 'framer-motion';
import type { TocItem } from '@/lib/extractHeadings';
import { useActiveSection } from '@/hooks/use-active-section';
import styles from './TableContent.module.css';

const NAVBAR_OFFSET = 96; // 6rem

interface TableContentProps {
  items: TocItem[];
  showProgress?: boolean; // default true
  showReadTime?: boolean;  // default true
}

export function TableContent({
  items,
  showProgress = true,
  showReadTime = true,
}: TableContentProps) {
  const { activeId, progress } = useActiveSection(items, {
    navbarOffset: NAVBAR_OFFSET,
    bottomThreshold: 40,
  });

  if (items.length === 0) return null;

  function handleLinkClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;

    // Scroll ke elemen, kemudian koreksi offset navbar
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Setelah smooth scroll selesai (~600ms), adjust untuk navbar
    setTimeout(() => {
      window.scrollBy({ top: -NAVBAR_OFFSET, behavior: 'smooth' });
    }, 600);
  }

  return (
    <nav className={styles.toc} aria-label="Table of contents">
      {/* ── Header: label + progress bar ───────────────────────── */}
      <div className={styles.header}>
        <p className={`${styles.label} font-mono`}>On this page</p>

        {showProgress && (
          <div className={styles.progressTrack} aria-hidden="true">
            <motion.div
              className={styles.progressBar}
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear', duration: 0.1 }}
            />
          </div>
        )}
      </div>

      {/* ── TOC List ────────────────────────────────────────────── */}
      <ul className={styles.list} role="list">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className={styles.item}>
              <a
                href={`#${item.id}`}
                className={`${styles.link} ${isActive ? styles.linkActive : ''}`}
                data-level={item.level}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {/* Indicator line — overlay border-left */}
                <span
                  className={`${styles.indicator} ${isActive ? styles.indicatorActive : ''}`}
                  aria-hidden="true"
                />

                {/* Text + read time */}
                <span
                  className={`${styles.text} ${item.level === 4 ? styles.textH4 : ''}`}
                >
                  {item.text}
                </span>

                {showReadTime && item.readTime && (
                  <span className={`${styles.readTimeLabel} font-mono`}>
                    {item.readTime}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
