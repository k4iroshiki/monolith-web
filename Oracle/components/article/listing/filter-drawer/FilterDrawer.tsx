"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./FilterDrawer.module.css";

interface FilterDrawerProps {
  children: (closeDrawer: () => void) => React.ReactNode;
  activeCount?: number;
}

export function FilterDrawer({ children, activeCount = 0 }: FilterDrawerProps) {
  const { t } = useOracleTranslation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className={`${styles.trigger} font-mono`}
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
      >
        <SlidersHorizontal size={15} aria-hidden="true" />
        <span>{t.articles.mobileFilterTrigger}</span>
        {activeCount > 0 && (
          <span className={styles.badge}>{activeCount}</span>
        )}
      </button>

      {isOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.articles.mobileDrawerTitle}
        >
          <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div className={styles.header}>
              <h2 className={`${styles.title} font-mono`}>
                {t.articles.mobileDrawerTitle}
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label={t.articles.mobileDrawerClose}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.content}>
              {children(() => setIsOpen(false))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
