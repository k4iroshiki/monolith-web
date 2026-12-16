"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, Palette } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Pillars.module.css";

export interface PillarStats {
  developmentArticles: number | null;
  developmentSeries: number | null;
  creativityArticles: number | null;
  creativitySeries: number | null;
  hasError?: boolean;
}

interface PillarsProps {
  stats: PillarStats;
}

const CELL_SIZE = 10;
const CELL_GAP = 4;
const GRID_STEP = CELL_SIZE + CELL_GAP;
const GRID_INTERVAL_MS = 110; // ~9 fps when active, 0 cost when idle

function DevelopmentCanvasGrid({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const computed = getComputedStyle(canvas);
    const levels = [
      computed.getPropertyValue("--color-bg-surface").trim() || "#1A1A1A",
      computed.getPropertyValue("--color-bg-elevated").trim() || "#222222",
      computed.getPropertyValue("--color-accent-hover").trim() || "#0B2CB1",
      computed.getPropertyValue("--color-accent").trim() || "#1951FC",
      computed.getPropertyValue("--color-accent-soft").trim() || "#73B8FC",
    ];

    let cols = 0;
    let rows = 0;
    let cells = new Uint8Array(0);
    let rafId = 0;
    let lastFrameAt = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      ctx.clearRect(0, 0, rect.width, rect.height);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const level = cells[r * cols + c] ?? 0;
          ctx.globalAlpha = level === 0 ? 0.1 : 0.12 + level * 0.1;
          ctx.fillStyle = levels[level] ?? levels[0];
          ctx.fillRect(c * GRID_STEP, r * GRID_STEP, CELL_SIZE, CELL_SIZE);
        }
      }
      ctx.globalAlpha = 1;
    };

    const initSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(rect.width / GRID_STEP);
      rows = Math.ceil(rect.height / GRID_STEP);
      cells = new Uint8Array(cols * rows);
      for (let i = 0; i < cells.length; i++) {
        cells[i] = Math.random() < 0.25 ? Math.floor(Math.random() * 5) : 0;
      }
      draw();
    };

    const loop = (now: number) => {
      if (document.visibilityState === "hidden" || prefersReduced) {
        rafId = 0;
        return;
      }
      if (now - lastFrameAt >= GRID_INTERVAL_MS) {
        lastFrameAt = now;
        for (let i = 0; i < cells.length; i++) {
          if (Math.random() < 0.08) {
            cells[i] = Math.random() < 0.35 ? Math.floor(Math.random() * 5) : 0;
          }
        }
        draw();
      }
      rafId = requestAnimationFrame(loop);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !prefersReduced && !rafId) {
        lastFrameAt = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (document.visibilityState === "hidden" && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    initSize();
    window.addEventListener("resize", initSize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    if (!prefersReduced) {
      lastFrameAt = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", initSize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [active, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${styles.devCanvas} ${active ? styles.devCanvasActive : ""}`}
    />
  );
}

function CreativityDesignOverlay({ active }: { active: boolean }) {
  const [scope, animate] = useAnimate();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!scope.current) return;

    if (!active) {
      animate(scope.current, { opacity: 0 }, { duration: 0.15 });
      return;
    }

    if (prefersReduced) {
      animate(scope.current, { opacity: 1 }, { duration: 0.15 });
      animate("[data-selection-box]", { width: "calc(100% - 28px)", height: "calc(100% - 28px)" }, { duration: 0 });
      animate("[data-handle]", { scale: 1, opacity: 1 }, { duration: 0 });
      animate("[data-cursor]", { opacity: 0 }, { duration: 0 });
      return;
    }

    let cancelled = false;
    const runSequence = async () => {
      await animate(scope.current, { opacity: 1 }, { duration: 0.12 });
      if (cancelled) return;

      // Reset selection box & handles, place cursor at top-left
      await Promise.all([
        animate("[data-selection-box]", { width: "0px", height: "0px" }, { duration: 0 }),
        animate("[data-handle]", { scale: 0, opacity: 0 }, { duration: 0 }),
        animate("[data-cursor]", { left: "14px", top: "14px", scale: 1, opacity: 1 }, { duration: 0.18 }),
      ]);
      if (cancelled) return;

      // Small click pulse
      await animate("[data-cursor]", { scale: 0.84 }, { duration: 0.08 });
      await animate("[data-cursor]", { scale: 1 }, { duration: 0.08 });
      if (cancelled) return;

      // Drag cursor to bottom-right while drawing selection box
      await Promise.all([
        animate(
          "[data-cursor]",
          { left: "calc(100% - 22px)", top: "calc(100% - 22px)" },
          { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
        ),
        animate(
          "[data-selection-box]",
          { width: "calc(100% - 28px)", height: "calc(100% - 28px)" },
          { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
        ),
      ]);
      if (cancelled) return;

      // Reveal 4 corner handles
      await animate("[data-handle]", { scale: 1, opacity: 1 }, { duration: 0.16 });
    };

    void runSequence();
    return () => {
      cancelled = true;
    };
  }, [active, animate, prefersReduced, scope]);

  return (
    <div ref={scope} className={styles.designOverlay} aria-hidden="true">
      <div data-selection-box className={styles.selectionBox}>
        <svg className={styles.selectionSvg} preserveAspectRatio="none">
          <defs>
            <linearGradient id="creativity-selection-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-accent)" />
              <stop offset="50%" stopColor="var(--color-atmosphere)" />
              <stop offset="100%" stopColor="var(--color-accent-soft)" />
            </linearGradient>
          </defs>
          <rect
            x="1"
            y="1"
            width="calc(100% - 2px)"
            height="calc(100% - 2px)"
            fill="none"
            stroke="url(#creativity-selection-grad)"
            strokeWidth="1.5"
            strokeDasharray="8 6"
            className={styles.selectionRect}
          />
        </svg>

        <span data-handle className={`${styles.handle} ${styles.handleTL}`} />
        <span data-handle className={`${styles.handle} ${styles.handleTR}`} />
        <span data-handle className={`${styles.handle} ${styles.handleBL}`} />
        <span data-handle className={`${styles.handle} ${styles.handleBR}`} />
      </div>

      {/* Design pointer SVG */}
      <svg
        data-cursor
        className={styles.designCursor}
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
      >
        <path
          d="M2.5 2L7.2 15.5L9.4 9.8L15.2 7.6L2.5 2Z"
          fill="var(--color-text-primary)"
          stroke="var(--color-bg-deep)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function Pillars({ stats }: PillarsProps) {
  const { t } = useOracleTranslation();
  const p = t.aboutPage.pillars;

  const [devHovered, setDevHovered] = useState(false);
  const [creaHovered, setCreaHovered] = useState(false);
  const [devTouchActive, setDevTouchActive] = useState(false);
  const [creaTouchActive, setCreaTouchActive] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const update = () => setIsTouchDevice(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const devActive = devHovered || (isTouchDevice && devTouchActive);
  const creaActive = creaHovered || (isTouchDevice && creaTouchActive);

  const formatValue = (val: number | null) =>
    val === null ? p.unavailableLabel : String(val);

  const isEmpty =
    !stats.hasError &&
    stats.developmentArticles === 0 &&
    stats.developmentSeries === 0 &&
    stats.creativityArticles === 0 &&
    stats.creativitySeries === 0;

  return (
    <section id="pillars" className={styles.section} aria-labelledby="pillars-heading">
      <div className={styles.rail}>
        <div className={styles.headerCell}>
          <div className={`${styles.sectionMeta} font-mono`}>
            <span className={styles.sectionNumber}>{p.sectionNumber}</span>
            <span className={styles.sectionLabel}>{p.label}</span>
          </div>
          <h2 id="pillars-heading" className={`${styles.heading} font-display`}>
            {p.heading}
          </h2>
          {stats.hasError && (
            <p className={`${styles.noticeError} font-mono`} role="status">
              {p.errorNotice}
            </p>
          )}
          {isEmpty && (
            <p className={`${styles.noticeMuted} font-mono`} role="status">
              {p.emptyNotice}
            </p>
          )}
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.columns}>
          {/* Development Pillar */}
          <div className={styles.columnWrapper}>
            <motion.article
              className={`${styles.pillarCard} ${styles.devCard} ${devActive ? styles.devCardActive : ""}`}
              onMouseEnter={() => setDevHovered(true)}
              onMouseLeave={() => setDevHovered(false)}
              onFocus={() => setDevHovered(true)}
              onBlur={() => setDevHovered(false)}
              onClick={() => {
                if (isTouchDevice) setDevTouchActive((v) => !v);
              }}
              onViewportEnter={() => {
                if (isTouchDevice) setDevTouchActive(true);
              }}
              viewport={{ once: true, amount: 0.45 }}
            >
              <DevelopmentCanvasGrid active={devActive} />

              <div className={styles.cardTop}>
                <span className={styles.iconBox} aria-hidden="true">
                  <Code2 size={20} strokeWidth={1.6} />
                </span>
                <h3 className={`${styles.pillarTitle} font-display`}>
                  {p.items.development.title}
                </h3>
                <p className={styles.pillarDesc}>{p.items.development.description}</p>
              </div>

              <div className={`${styles.statsRow} font-mono`}>
                <Link
                  href="/articles?category=development"
                  className={styles.statLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={styles.statValue}>
                    {formatValue(stats.developmentArticles)}
                  </span>
                  <span className={styles.statLabel}>
                    {p.articlesLabel}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  href="/series?category=development"
                  className={styles.statLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={styles.statValue}>
                    {formatValue(stats.developmentSeries)}
                  </span>
                  <span className={styles.statLabel}>
                    {p.seriesLabel}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </motion.article>

            <GridLine
              orientation="vertical"
              origin="top"
              className={styles.verticalDivider}
            />
          </div>

          {/* Creativity Pillar */}
          <div className={styles.columnWrapper}>
            <motion.article
              className={`${styles.pillarCard} ${styles.creativityCard} ${creaActive ? styles.creativityCardActive : ""}`}
              onMouseEnter={() => setCreaHovered(true)}
              onMouseLeave={() => setCreaHovered(false)}
              onFocus={() => setCreaHovered(true)}
              onBlur={() => setCreaHovered(false)}
              onClick={() => {
                if (isTouchDevice) setCreaTouchActive((v) => !v);
              }}
              onViewportEnter={() => {
                if (isTouchDevice) setCreaTouchActive(true);
              }}
              viewport={{ once: true, amount: 0.45 }}
            >
              <CreativityDesignOverlay active={creaActive} />

              <div className={styles.cardTop}>
                <span className={styles.iconBox} aria-hidden="true">
                  <Palette size={20} strokeWidth={1.6} />
                </span>
                <h3 className={`${styles.pillarTitle} font-display`}>
                  {p.items.creativity.title}
                </h3>
                <p className={styles.pillarDesc}>{p.items.creativity.description}</p>
              </div>

              <div className={`${styles.statsRow} font-mono`}>
                <Link
                  href="/articles?category=creativity"
                  className={styles.statLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={styles.statValue}>
                    {formatValue(stats.creativityArticles)}
                  </span>
                  <span className={styles.statLabel}>
                    {p.articlesLabel}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  href="/series?category=creativity"
                  className={styles.statLink}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={styles.statValue}>
                    {formatValue(stats.creativitySeries)}
                  </span>
                  <span className={styles.statLabel}>
                    {p.seriesLabel}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </motion.article>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
