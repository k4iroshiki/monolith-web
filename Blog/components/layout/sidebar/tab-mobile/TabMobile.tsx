"use client";

import { Rss } from 'lucide-react';
import styles from './TabMobile.module.css';

interface TabMobileProps {
  isOpen: boolean;
  onOpen: () => void;
}

export function TopMobile({ isOpen, onOpen }: TabMobileProps) {
  return (
    <button
      type="button"
      className={`${styles.mobileTrigger} ${isOpen ? styles.mobileTriggerHidden : ''}`}
      onClick={onOpen}
      aria-label="Show upcoming and latest articles"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
    >
      <Rss size={20} />
      <span className={styles.mobileTriggerDot} aria-hidden="true" />
    </button>
  );
}