"use client";

/**
 * ListingHeader — Blog/components/article/listing/header
 * ─────────────────────────────────────────────────────────────────────────────
 * Page header untuk halaman /articles (dan /articles?category=...).
 *
 * Menampilkan:
 * - Breadcrumb  — "Home / Articles" (atau "Home / Articles / Development")
 * - Eyebrow     — label tetap: "PROJECT ARCHIVE"
 * - Judul dinamis — berubah mengikuti filter kategori yang aktif
 * - Subtext     — deskripsi singkat yang juga menyesuaikan kategori
 * - Article counter — total artikel yang tersedia / hasil filter
 * - Decorative accent — garis-garis background, glow kanan
 *
 * Props:
 *   category?  — 'development' | 'creativity' | undefined (semua)
 *   totalCount? — jumlah artikel yang ditemukan, untuk counter di kanan
 *
 * Sesuai design system:
 *   - Background:  #111216 (--color-base)
 *   - Surface:     #17171B (--color-surface)
 *   - Accent dev:  #5C6BC0 (Slate Indigo)
 *   - Accent crea: #8676D9 (Soft Violet-Indigo)
 *   - Prima:       #FD8A34 (eyebrow, glow)
 *   - Text muted:  #E4E0DC (--color-warm-silver)
 *   - Font heading: font-zzz (ZZZ.ttf)
 *   - Font mono:    font-mono (JetBrains Mono)
 *   - Layout/spacing: CSS Modules
 *   - Animasi:     CSS @keyframes (hero-in pattern dari Hero.module.css)
 */

import Link from "next/link";
import { Home, ChevronRight, Code2, Palette, BookOpen } from "lucide-react";
import styles from "./Header.module.css";

// ── Types ─────────────────────────────────────────────────────────────────────

export type ListingCategory = "development" | "creativity";

export interface ListingHeaderProps {
  /** Filter kategori aktif — undefined berarti tampilkan semua artikel. */
  category?: ListingCategory;
  /** Total artikel yang tersedia setelah filter diterapkan. */
  totalCount?: number;
}

// ── Config per kategori ────────────────────────────────────────────────────────

const CATEGORY_CONFIG = {
  development: {
    label:       "Development",
    title:       "Engineering\nNotes",
    description: "Code breakdowns, architecture decisions, and lessons learned while building real systems.",
    icon:        Code2,
    accentClass: styles.accentDevelopment,
    glowClass:   styles.glowDevelopment,
    dotClass:    styles.dotDevelopment,
  },
  creativity: {
    label:       "Creativity",
    title:       "Design\nThinking",
    description: "Visual decisions, process breakdowns, and ideas behind the work — documented as they happen.",
    icon:        Palette,
    accentClass: styles.accentCreativity,
    glowClass:   styles.glowCreativity,
    dotClass:    styles.dotCreativity,
  },
} as const;

const DEFAULT_CONFIG = {
  title:       "All\nArticles",
  description: "Engineering notes, design decisions, and the occasional dead end — written down while it's still fresh.",
  icon:        BookOpen,
  accentClass: styles.accentDefault,
  glowClass:   styles.glowDefault,
  dotClass:    styles.dotDefault,
};

// ── Breadcrumb ────────────────────────────────────────────────────────────────

interface BreadcrumbProps {
  category?: ListingCategory;
}

function Breadcrumb({ category }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
      <ol className={styles.breadcrumbList} role="list">
        <li className={styles.breadcrumbItem}>
          <Link href="/" className={styles.breadcrumbLink}>
            <Home size={11} aria-hidden="true" className={styles.breadcrumbHomeIcon} />
            <span>Home</span>
          </Link>
        </li>

        <li className={styles.breadcrumbSeparator} aria-hidden="true">
          <ChevronRight size={11} />
        </li>

        <li className={styles.breadcrumbItem}>
          {category ? (
            <Link href="/article" className={styles.breadcrumbLink}>
              Articles
            </Link>
          ) : (
            <span className={styles.breadcrumbCurrent} aria-current="page">
              Articles
            </span>
          )}
        </li>

        {category && (
          <>
            <li className={styles.breadcrumbSeparator} aria-hidden="true">
              <ChevronRight size={11} />
            </li>
            <li className={styles.breadcrumbItem}>
              <span className={styles.breadcrumbCurrent} aria-current="page">
                {CATEGORY_CONFIG[category].label}
              </span>
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}

// ── Counter badge ─────────────────────────────────────────────────────────────

interface CounterProps {
  count: number;
  category?: ListingCategory;
}

function CounterBadge({ count, category }: CounterProps) {
  const dotClass = category
    ? CATEGORY_CONFIG[category].dotClass
    : DEFAULT_CONFIG.dotClass;

  return (
    <span className={styles.counter} aria-label={`${count} articles available`}>
      <span className={`${styles.counterDot} ${dotClass}`} aria-hidden="true" />
      <span className={`${styles.counterNumber} font-mono`}>{count}</span>
      <span className={`${styles.counterLabel} font-mono`}>
        {count === 1 ? "entry" : "entries"}
      </span>
    </span>
  );
}

// ── Decorative grid lines ─────────────────────────────────────────────────────

function DecorativeGrid() {
  return (
    <div className={styles.decorGrid} aria-hidden="true">
      <svg
        className={styles.decorSvg}
        viewBox="0 0 800 220"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Vertical lines */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={i * 62}
            y1={0}
            x2={i * 62}
            y2={220}
            stroke="rgba(228,224,220,0.045)"
            strokeWidth={1}
          />
        ))}
        {/* Horizontal lines */}
        {Array.from({ length: 5 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={i * 55}
            x2={800}
            y2={i * 55}
            stroke="rgba(228,224,220,0.045)"
            strokeWidth={1}
          />
        ))}
        {/* Accent corner mark — top-left */}
        <rect
          x={0} y={0}
          width={40} height={40}
          rx={4}
          fill="none"
          stroke="rgba(253,138,52,0.2)"
          strokeWidth={1}
        />
        <rect
          x={8} y={8}
          width={24} height={24}
          rx={2}
          fill="rgba(253,138,52,0.06)"
          stroke="rgba(253,138,52,0.25)"
          strokeWidth={1}
        />
      </svg>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function ListingHeader({ category, totalCount }: ListingHeaderProps) {
  const cfg = category ? CATEGORY_CONFIG[category] : null;

  const title       = cfg ? cfg.title       : DEFAULT_CONFIG.title;
  const description = cfg ? cfg.description : DEFAULT_CONFIG.description;
  const glowClass   = cfg ? cfg.glowClass   : DEFAULT_CONFIG.glowClass;
  const accentClass = cfg ? cfg.accentClass : DEFAULT_CONFIG.accentClass;
  const Icon        = cfg ? cfg.icon        : DEFAULT_CONFIG.icon;

  // Split title on "\n" so each word gets its own line with staggered animation
  const titleLines = title.split("\n");

  return (
    <header className={styles.header} aria-labelledby="listing-heading">
      {/* ── Background layer ──────────────────────────────────────────────── */}
      <DecorativeGrid />
      <div className={`${styles.bgGlow} ${glowClass}`} aria-hidden="true" />
      <div className={styles.bgFade} aria-hidden="true" />

      {/* ── Accent left rule ──────────────────────────────────────────────── */}
      <div className={`${styles.leftAccent} ${accentClass}`} aria-hidden="true" />

      {/* ── Inner content ─────────────────────────────────────────────────── */}
      <div className={styles.inner}>

        {/* Breadcrumb */}
        <Breadcrumb category={category} />

        {/* Header body */}
        <div className={styles.body}>

          {/* Left: eyebrow + title + desc */}
          <div className={styles.textCol}>
            {/* Eyebrow row */}
            <div className={styles.eyebrowRow}>
              <span className={`${styles.eyebrow} font-mono`}>
                PROJECT ARCHIVE
              </span>
              {/* Category indicator pill */}
              {cfg && (
                <span className={`${styles.categoryPill} ${accentClass} font-mono`}>
                  <Icon size={10} aria-hidden="true" />
                  {cfg.label}
                </span>
              )}
            </div>

            {/* Title — each line has its own animation delay */}
            <h1
              id="listing-heading"
              className={`${styles.title} font-zzz`}
              aria-label={title.replace("\n", " ")}
            >
              {titleLines.map((line, i) => (
                <span
                  key={i}
                  className={styles.titleLine}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  {line}
                  {/* Accent dot on last word, only for filtered view */}
                  {cfg && i === titleLines.length - 1 && (
                    <span className={`${styles.titleDot} ${accentClass}`} aria-hidden="true">
                      .
                    </span>
                  )}
                </span>
              ))}
            </h1>

            {/* Description */}
            <p className={`${styles.description} font-body`}>
              {description}
            </p>
          </div>

          {/* Right: counter + divider line */}
          <div className={styles.metaCol}>
            {/* Vertical rule separating meta from title */}
            <div className={`${styles.metaDivider} ${accentClass}`} aria-hidden="true" />

            {/* Counter */}
            {typeof totalCount === "number" && (
              <div className={styles.metaContent}>
                <CounterBadge count={totalCount} category={category} />

                {/* Status label */}
                <span className={`${styles.statusLabel} font-mono`}>
                  {category
                    ? `${CATEGORY_CONFIG[category].label} articles`
                    : "All articles"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Bottom rule ───────────────────────────────────────────────────── */}
        <div className={styles.bottomRule} aria-hidden="true" />
      </div>
    </header>
  );
}
