"use client";

import { useState } from 'react';
import { Sidebar, type UpcomingArticle, type LatestArticle } from '../Sidebar';
import { TopMobile } from '../tab-mobile/TabMobile';
import styles from './Tab.module.css';

interface JournalTabProps {
  latestArticles: LatestArticle[];
  upcomingArticles: UpcomingArticle[];
}

export function JournalTab({ latestArticles, upcomingArticles }: JournalTabProps) {
  const [isOpen, setIsOpen] = useState(false);

  const onOpen = () => setIsOpen(true);
  const onClose = () => setIsOpen(false);

  return (
    <>
      {/* Desktop trigger */}
      <button
        type="button"
        className={styles.tab}
        onClick={onOpen}
        aria-label="Show upcoming and latest articles"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span className={`${styles.tabText} font-mono`}>Check New Updates</span>
        <span className={styles.tabTick} />
      </button>

      {/* Mobile trigger — komponen terpisah, sama state */}
      <TopMobile isOpen={isOpen} onOpen={onOpen} />

      {/* Panel — controlled dari sini */}
      <Sidebar
        isOpen={isOpen}
        onClose={onClose}
        latestArticles={latestArticles}
        upcomingArticles={upcomingArticles}
      />
    </>
  );
}