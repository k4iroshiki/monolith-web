"use client";

import { useState } from 'react';
import { Sidebar } from '../Sidebar';
import styles from './Tab.module.css';

export function JournalTab() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.tab}
        onClick={() => setIsOpen(true)}
        aria-label="Show upcoming and latest articles"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span className={`${styles.tabText} font-mono`}>Check New Updates</span>
        <span className={styles.tabTick} />
      </button>

      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}