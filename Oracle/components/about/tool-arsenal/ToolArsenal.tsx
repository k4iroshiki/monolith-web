'use client';

/**
 * ToolArsenal — Blog/components/about/tool-arsenal
 * ─────────────────────────────────────────────────────────────────────────────
 * TOOLS & STACK — daftar tools teknis dengan ikon dan kategori.
 * Grid responsif dengan hover state subtle.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import styles from './ToolArsenal.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

interface Tool {
  name: string;
  category: string;
  /** Hex warna brand tool untuk icon/accent */
  color: string;
  /** Singkatan 2 karakter sebagai fallback ikon */
  abbr: string;
}

const TOOLS: Tool[] = [
  // Languages
  { name: 'TypeScript', category: 'Language',       color: '#3178C6', abbr: 'TS' },
  { name: 'JavaScript', category: 'Language',       color: '#F7DF1E', abbr: 'JS' },
  { name: 'CSS',        category: 'Language',       color: '#1572B6', abbr: 'CS' },
  { name: 'SQL',        category: 'Language',       color: '#336791', abbr: 'SQ' },
  // Frameworks
  { name: 'Next.js',    category: 'Framework',      color: '#FFFFFF', abbr: 'NX' },
  { name: 'React',      category: 'Framework',      color: '#61DAFB', abbr: 'RC' },
  { name: 'NestJS',     category: 'Framework',      color: '#E0234E', abbr: 'NS' },
  { name: 'Tailwind',   category: 'Framework',      color: '#06B6D4', abbr: 'TW' },
  // Tooling
  { name: 'Vite',       category: 'Build',          color: '#646CFF', abbr: 'VT' },
  { name: 'Prisma',     category: 'Database',       color: '#2D3748', abbr: 'PR' },
  { name: 'PostgreSQL', category: 'Database',       color: '#336791', abbr: 'PG' },
  { name: 'Docker',     category: 'Infrastructure', color: '#2496ED', abbr: 'DK' },
  { name: 'Git',        category: 'Infrastructure', color: '#F05032', abbr: 'GT' },
  { name: 'Linux',      category: 'Infrastructure', color: '#FCC624', abbr: 'LX' },
  // Design
  { name: 'Figma',      category: 'Design',         color: '#F24E1E', abbr: 'FG' },
  { name: 'Framer',     category: 'Motion',         color: '#0055FF', abbr: 'FM' },
  { name: 'GSAP',       category: 'Motion',         color: '#88CE02', abbr: 'GS' },
];

// ── Animation ─────────────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function ToolArsenal() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="tools-heading">
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <span className={`${styles.eyebrow} font-mono`}>TOOLS & STACK</span>
          <h2 id="tools-heading" className={`${styles.heading} font-zzz`}>
            Yang saya<br />gunakan<span className={styles.dot}>.</span>
          </h2>
          <p className={`${styles.subtext} font-body`}>
            Stack yang saya andalkan setiap hari — dipilih bukan karena tren,
            tapi karena terbukti bisa diandalkan.
          </p>
        </div>

        {/* Grid */}
        <motion.div
          className={styles.grid}
          variants={CONTAINER}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
          role="list"
          aria-label="Tools dan teknologi"
        >
          {TOOLS.map((tool) => (
            <motion.div
              key={tool.name}
              className={styles.tool}
              variants={ITEM}
              role="listitem"
              style={{ '--tool-color': tool.color } as React.CSSProperties}
            >
              {/* Abbr badge sebagai ikon fallback */}
              <div className={`${styles.toolIcon} font-mono`} aria-hidden="true">
                {tool.abbr}
              </div>
              <div className={styles.toolInfo}>
                <span className={`${styles.toolName} font-mono`}>{tool.name}</span>
                <span className={`${styles.toolCategory} font-mono`}>{tool.category}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
