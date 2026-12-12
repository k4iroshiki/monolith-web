'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, PenLine, Layers, GitBranch } from 'lucide-react';
import styles from './ShortAbout.module.css';

const pillars = [
  {
    icon: PenLine,
    label: 'Engineering Notes',
    desc: 'Architecture decisions, tradeoffs, and honest postmortems — the kind of context that rarely makes it into the README.',
  },
  {
    icon: Layers,
    label: 'Design Process',
    desc: 'From rough sketches to shipped interfaces — visual thinking documented at each stage, not polished after the fact.',
  },
  {
    icon: GitBranch,
    label: 'Build Log',
    desc: 'Real-time entries from active projects. Messy in the middle, clear at the end — progress tracked as it happens.',
  },
] as const;

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] },
  },
};

export function ShortAbout() {
  return (
    <section className={styles.section} aria-labelledby="about-heading">
      {/* Divider rule */}
      <div className={styles.topRule} aria-hidden="true" />

      <motion.div
        className={styles.inner}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        {/* Left column — label + headline + body + CTA */}
        <motion.div className={styles.lead} variants={itemVariants}>
          <span className={`${styles.eyebrow} font-mono`}>ABOUT THIS BLOG</span>

          <h2 id="about-heading" className={`${styles.headline} font-zzz`}>
            Built in public,{' '}
            <span className={styles.headlineAccent}>written to last.</span>
          </h2>

          <p className={`${styles.body} font-body`}>
            This is a running log of how things get made — Kairoshi&apos;s engineering
            journal. Not tutorials. Not opinion pieces. Just the actual decisions,
            mistakes, and breakthroughs that happen while building real products.
          </p>

          <p className={`${styles.body} font-body`} style={{ marginTop: '0.75rem' }}>
            Every entry is written while the context is still fresh — so the
            reasoning is honest, and the dead ends are included.
          </p>

          <Link href="/about" className={styles.cta} id="about-blog-cta">
            <span>Learn more about this journal</span>
            <ArrowUpRight size={16} className={styles.ctaIcon} aria-hidden="true" />
          </Link>
        </motion.div>

        {/* Right column — pillars */}
        <div className={styles.pillars} role="list">
          {pillars.map(({ icon: Icon, label, desc }) => (
            <motion.div
              key={label}
              className={styles.pillar}
              role="listitem"
              variants={itemVariants}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15, ease: [0.25, 1, 0.5, 1] as [number, number, number, number] }}
            >
              <div className={styles.pillarHeader}>
                <span className={styles.pillarIcon} aria-hidden="true">
                  <Icon size={16} strokeWidth={1.75} />
                </span>
                <span className={`${styles.pillarLabel} font-mono`}>{label}</span>
              </div>
              <p className={`${styles.pillarDesc} font-body`}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bottom rule */}
      <div className={styles.bottomRule} aria-hidden="true" />
    </section>
  );
}
