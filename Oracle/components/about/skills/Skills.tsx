'use client';

/**
 * Skills — Blog/components/about/skills
 * ─────────────────────────────────────────────────────────────────────────────
 * Grid skill interaktif. Hover pada chip menampilkan detail: level, deskripsi
 * singkat, dan contoh pemakaian. Tap-to-expand di mobile.
 */

import { useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import styles from './Skills.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

type SkillLevel = 'Expert' | 'Proficient' | 'Familiar';

interface Skill {
  name: string;
  level: SkillLevel;
  category: string;
  detail: string;
}

const SKILLS: Skill[] = [
  // Frontend
  { name: 'React',        level: 'Expert',     category: 'Frontend',    detail: 'Komponen, hooks, state management, performance optimization. Dipakai di hampir semua project.' },
  { name: 'Next.js',      level: 'Expert',     category: 'Frontend',    detail: 'App Router, RSC, SSR/SSG, API routes, middleware. Stack utama untuk semua web project.' },
  { name: 'TypeScript',   level: 'Expert',     category: 'Frontend',    detail: 'Type safety, generic utility types, strict mode. Tidak ada project baru tanpa TS.' },
  { name: 'Framer Motion',level: 'Proficient', category: 'Motion',      detail: 'Page transition, gesture, layout animation, scroll-linked. Library utama untuk motion UI.' },
  { name: 'CSS Modules',  level: 'Expert',     category: 'Frontend',    detail: 'Layout kompleks, custom property, responsive tanpa Tailwind untuk non-token styling.' },
  { name: 'Tailwind CSS', level: 'Expert',     category: 'Frontend',    detail: 'Token warna & tipografi. Dikombinasi dengan CSS Modules sesuai konvensi project.' },
  // Backend
  { name: 'NestJS',       level: 'Proficient', category: 'Backend',     detail: 'Module, service, controller, guard, pipe. Struktur modular untuk REST API.' },
  { name: 'Node.js',      level: 'Proficient', category: 'Backend',     detail: 'HTTP server, streaming, event loop. Fondasi runtime untuk semua proyek server-side.' },
  { name: 'PostgreSQL',   level: 'Proficient', category: 'Database',    detail: 'Relational schema, query optimization, migration via Prisma.' },
  { name: 'Prisma',       level: 'Proficient', category: 'Database',    detail: 'ORM type-safe, migration, seeding. Dipakai bersama PostgreSQL di semua project.' },
  // Design
  { name: 'Figma',        level: 'Expert',     category: 'Design',      detail: 'Design system, komponen library, prototyping interaktif, handoff spec.' },
  { name: 'GSAP',         level: 'Familiar',   category: 'Motion',      detail: 'Timeline kompleks, ScrollTrigger. Dipakai untuk animasi yang di luar kapasitas Framer Motion.' },
  // Infra
  { name: 'Docker',       level: 'Proficient', category: 'Infrastructure', detail: 'Multi-service compose, Dockerfile per workspace, production deployment.' },
  { name: 'Git',          level: 'Expert',     category: 'Infrastructure', detail: 'Branch strategy, rebase workflow, monorepo management.' },
];

const LEVEL_COLOR: Record<SkillLevel, string> = {
  Expert:     'var(--color-prima, #FD8A34)',
  Proficient: 'var(--color-development, #5C6BC0)',
  Familiar:   'var(--color-text-muted, #9CA3AF)',
};

// ── Animation ─────────────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const CHIP = {
  hidden: { opacity: 0, scale: 0.9 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function Skills() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });
  const [active, setActive] = useState<Skill | null>(null);

  const toggle = (skill: Skill) => {
    setActive((prev) => (prev?.name === skill.name ? null : skill));
  };

  return (
    <section ref={ref} className={styles.section} aria-labelledby="skills-heading">
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <span className={`${styles.eyebrow} font-mono`}>SKILLS</span>
          <h2 id="skills-heading" className={`${styles.heading} font-zzz`}>
            Apa yang saya<br />bisa<span className={styles.dot}>.</span>
          </h2>
        </div>

        {/* Legend */}
        <div className={styles.legend} aria-label="Level indicator">
          {(['Expert', 'Proficient', 'Familiar'] as SkillLevel[]).map((level) => (
            <span key={level} className={`${styles.legendItem} font-mono`}>
              <span
                className={styles.legendDot}
                style={{ background: LEVEL_COLOR[level] }}
                aria-hidden="true"
              />
              {level}
            </span>
          ))}
        </div>

        {/* Skills grid */}
        <motion.div
          className={styles.grid}
          variants={CONTAINER}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
          role="list"
          aria-label="Skill chips"
        >
          {SKILLS.map((skill) => {
            const isActive = active?.name === skill.name;
            return (
              <motion.button
                key={skill.name}
                className={styles.chip}
                variants={CHIP}
                role="listitem"
                aria-pressed={isActive}
                aria-label={`${skill.name} — ${skill.level}`}
                onClick={() => toggle(skill)}
                style={{
                  '--chip-accent': LEVEL_COLOR[skill.level],
                } as React.CSSProperties}
                data-active={isActive || undefined}
              >
                <span className={`${styles.chipName} font-mono`}>{skill.name}</span>
                <span className={styles.chipDot} aria-hidden="true" />
                <span className={`${styles.chipCategory} font-mono`}>{skill.category}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Skill Detail panel */}
        <AnimatePresence>
          {active && (
            <motion.div
              key={active.name}
              className={styles.detail}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              role="region"
              aria-label={`Skill detail: ${active.name}`}
            >
              <div className={styles.detailHeader}>
                <div>
                  <span className={`${styles.detailName} font-zzz`}>{active.name}</span>
                  <span
                    className={`${styles.detailLevel} font-mono`}
                    style={{ color: LEVEL_COLOR[active.level] }}
                  >
                    {active.level}
                  </span>
                </div>
                <button
                  className={styles.detailClose}
                  onClick={() => setActive(null)}
                  aria-label="Tutup detail"
                >
                  <X size={14} />
                </button>
              </div>
              <p className={`${styles.detailBody} font-body`}>{active.detail}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
