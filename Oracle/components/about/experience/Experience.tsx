'use client';

/**
 * Experience — Blog/components/about/experience
 * ─────────────────────────────────────────────────────────────────────────────
 * Timeline pengalaman kronologis — klien, peran, dan periode.
 * Desktop: 2 kolom (tahun sticky kiri, card kanan).
 * Mobile: timeline vertikal linear.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Badge } from '@kairoshi/ui';
import styles from './Experience.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

interface ExperienceEntry {
  period: string;
  role: string;
  company: string;
  type: string;
  description: string;
  tags: string[];
  isCurrent?: boolean;
}

const EXPERIENCES: ExperienceEntry[] = [
  {
    period: '2025 — Sekarang',
    role: 'Frontend Engineer & Designer',
    company: 'Freelance / Independent',
    type: 'Freelance',
    description: 'Membangun dan merancang web application untuk klien berbagai industri. Fokus pada frontend architecture, design system, dan motion UI yang dapat di-maintain.',
    tags: ['Next.js', 'TypeScript', 'Framer Motion', 'Figma'],
    isCurrent: true,
  },
  {
    period: '2024 — 2025',
    role: 'Full-stack Developer',
    company: 'Startup Project',
    type: 'Project',
    description: 'Pengembangan platform internal dari nol: API NestJS, database schema Prisma, dan frontend Next.js. Dari arsitektur sampai deployment.',
    tags: ['NestJS', 'PostgreSQL', 'React', 'Docker'],
  },
  {
    period: '2023 — 2024',
    role: 'UI/UX Designer',
    company: 'Kolaborasi Design',
    type: 'Collaboration',
    description: 'Merancang sistem visual dan komponen library untuk tim. Design system, prototyping, dan handoff spec ke tim development.',
    tags: ['Figma', 'Design System', 'Prototyping'],
  },
  {
    period: '2022 — 2023',
    role: 'Frontend Developer',
    company: 'Proyek Personal & Belajar',
    type: 'Personal',
    description: 'Memulai perjalanan web development — dari HTML/CSS ke React, lalu TypeScript. Menyelesaikan beberapa project portfolio pertama.',
    tags: ['React', 'CSS', 'JavaScript'],
  },
];

// ── Animation ─────────────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const ENTRY = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function Experience() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="experience-heading">
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <span className={`${styles.eyebrow} font-mono`}>EXPERIENCE</span>
          <h2 id="experience-heading" className={`${styles.heading} font-zzz`}>
            Perjalanan<span className={styles.dot}>.</span>
          </h2>
        </div>

        {/* Timeline */}
        <motion.div
          className={styles.timeline}
          variants={CONTAINER}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
        >
          {EXPERIENCES.map((exp, index) => (
            <motion.div
              key={`${exp.company}-${index}`}
              className={styles.entry}
              variants={ENTRY}
            >
              {/* Left: period */}
              <div className={`${styles.period} font-mono`}>
                <span className={styles.periodText}>{exp.period}</span>
                {exp.isCurrent && (
                  <Badge intent="active" withDot>Current</Badge>
                )}
              </div>

              {/* Center: timeline dot + line */}
              <div className={styles.timelineCol} aria-hidden="true">
                <div className={styles.dot} />
                {index < EXPERIENCES.length - 1 && (
                  <div className={styles.line} />
                )}
              </div>

              {/* Right: content */}
              <div className={styles.content}>
                <div className={styles.contentHeader}>
                  <h3 className={`${styles.role} font-zzz`}>{exp.role}</h3>
                  <span className={`${styles.company} font-mono`}>{exp.company}</span>
                  <span className={`${styles.type} font-mono`}>{exp.type}</span>
                </div>
                <p className={`${styles.description} font-body`}>{exp.description}</p>
                <div className={styles.tags}>
                  {exp.tags.map((tag) => (
                    <span key={tag} className={`${styles.tag} font-mono`}>{tag}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
