"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./ScrollRuler.module.css";

export interface RulerSection {
  id: string;
  label: string;
}

interface PositionedSection extends RulerSection {
  topPct: number;
}

const TOTAL_TICKS = 25;
const TRACK_HEIGHT = 220;

export function ScrollRuler({ sections }: { sections: RulerSection[] }) {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [positioned, setPositioned] = useState<PositionedSection[]>(() =>
    sections.map((s, i) => ({
      ...s,
      topPct: sections.length > 1 ? (i / (sections.length - 1)) * 100 : 0,
    }))
  );
  const navRef = useRef<HTMLElement | null>(null);

  const measurePositions = useCallback(() => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;

    const measured = sections.map((sec, idx) => {
      const el = document.getElementById(sec.id);
      if (!el) {
        return {
          ...sec,
          topPct: sections.length > 1 ? (idx / (sections.length - 1)) * 100 : 0,
        };
      }
      const top = el.getBoundingClientRect().top + window.scrollY;
      const pct = Math.min(96, Math.max(4, (top / document.documentElement.scrollHeight) * 100));
      return { ...sec, topPct: pct };
    });

    setPositioned(measured);
  }, [sections]);

  useEffect(() => {
    measurePositions();
    window.addEventListener("resize", measurePositions, { passive: true });
    return () => window.removeEventListener("resize", measurePositions);
  }, [measurePositions]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      setProgress(ratio);

      const triggerY = scrollY + window.innerHeight * 0.35;
      let current = sections[0]?.id ?? "";
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= triggerY) {
            current = sec.id;
          }
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  const handleBlurCapture = (e: React.FocusEvent<HTMLElement>) => {
    if (!navRef.current?.contains(e.relatedTarget as Node)) {
      setIsOpen(false);
    }
  };

  return (
    <nav
      ref={navRef}
      aria-label={t.ruler.ariaLabel}
      className={styles.rulerNav}
      data-open={isOpen}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocusCapture={() => setIsOpen(true)}
      onBlurCapture={handleBlurCapture}
    >
      {/* Proportional section labels revealed on hover/focus */}
      <div className={styles.labelsColumn}>
        {positioned.map((sec) => {
          const isActive = sec.id === activeId;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              aria-current={isActive ? "true" : undefined}
              style={{ top: `${sec.topPct}%` }}
              className={`${styles.sectionButton} font-mono ${isActive ? styles.sectionButtonActive : ""}`}
            >
              {isActive && <span className={styles.activeDot} aria-hidden="true" />}
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Ruler ticks + reading position indicator */}
      <div
        className={styles.trackWrapper}
        role="presentation"
        onClick={() => setIsOpen((v) => !v)}
      >
        {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
          const isMajor = i % 4 === 0;
          return (
            <span
              key={i}
              aria-hidden="true"
              className={`${styles.tick} ${isMajor ? styles.tickMajor : styles.tickMinor}`}
            />
          );
        })}

        {positioned.map((sec) => (
          <span
            key={sec.id}
            aria-hidden="true"
            style={{ top: `${sec.topPct}%` }}
            className={`${styles.sectionMarker} ${sec.id === activeId ? styles.sectionMarkerActive : ""}`}
          />
        ))}

        <span
          aria-hidden="true"
          className={styles.readingMarker}
          style={{ transform: `translateY(${progress * (TRACK_HEIGHT - 2)}px)` }}
        />
      </div>
    </nav>
  );
}
