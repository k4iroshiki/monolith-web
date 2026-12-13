"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { TocItem } from "@/lib/extractHeadings";
import { useActiveSection } from "@/hooks/use-active-section";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./TableContent.module.css";

const NAVBAR_OFFSET = 88;
const RULER_TICKS = 25;

interface TableContentProps {
  items: TocItem[];
  variant?: "desktop" | "mobile";
}

export function TableContent({
  items,
  variant = "desktop",
}: TableContentProps) {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { activeId, progress } = useActiveSection(items, {
    navbarOffset: NAVBAR_OFFSET,
    bottomThreshold: 40,
  });

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;

    const top =
      el.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReduced ? "auto" : "smooth",
    });

    if (variant === "mobile") {
      setMobileOpen(false);
    }
  };

  if (variant === "mobile") {
    if (items.length === 0) return null;

    return (
      <div className={styles.mobileToc}>
        <button
          type="button"
          className={`${styles.mobileToggle} font-mono`}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
        >
          <span>{t.articleDetail.tocMobileToggle}</span>
          <span className={styles.mobileMeta}>
            <span>{Math.round(progress)}%</span>
            {mobileOpen ? (
              <ChevronUp size={15} aria-hidden="true" />
            ) : (
              <ChevronDown size={15} aria-hidden="true" />
            )}
          </span>
        </button>

        {mobileOpen && (
          <nav aria-label={t.articleDetail.tocHeading} className={styles.mobilePanel}>
            <ul className={styles.mobileList}>
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      data-level={item.level}
                      aria-current={isActive ? "location" : undefined}
                      className={`${styles.mobileLink} ${isActive ? styles.mobileLinkActive : ""}`}
                      onClick={(e) => handleLinkClick(e, item.id)}
                    >
                      <span>{item.text}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    );
  }

  return (
    <nav className={styles.toc} aria-label={t.articleDetail.tocHeading}>
      <div className={styles.header}>
        <span className={`${styles.label} font-mono`}>
          {items.length > 0
            ? t.articleDetail.tocHeading
            : t.articleDetail.tocProgressLabel}
        </span>
        <span className={`${styles.percent} font-mono`} aria-hidden="true">
          {String(Math.round(progress)).padStart(2, "0")}%
        </span>
      </div>

      <div className={styles.rulerBody}>
        {/* Vertical reading ruler with scroll-filled scale */}
        <div className={styles.rulerTrack} aria-hidden="true">
          <div className={styles.ticksColumn}>
            {Array.from({ length: RULER_TICKS }).map((_, i) => (
              <span
                key={i}
                className={`${styles.tick} ${i % 4 === 0 ? styles.tickMajor : styles.tickMinor}`}
              />
            ))}
          </div>
          <div className={styles.scaleRail}>
            <div
              className={styles.scaleFill}
              style={{ height: `${progress}%` }}
            />
          </div>
        </div>

        {/* Clickable heading markers */}
        {items.length > 0 && (
          <ul className={styles.list}>
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className={styles.item}>
                  <a
                    href={`#${item.id}`}
                    data-level={item.level}
                    aria-current={isActive ? "location" : undefined}
                    className={`${styles.link} ${isActive ? styles.linkActive : ""}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                  >
                    <span
                      className={`${styles.marker} ${isActive ? styles.markerActive : ""}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`${styles.text} ${item.level === 4 ? styles.textH4 : ""}`}
                    >
                      {item.text}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
}
