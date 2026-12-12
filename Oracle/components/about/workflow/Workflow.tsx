'use client';

/**
 * Workflow — Blog/components/about/workflow
 * ─────────────────────────────────────────────────────────────────────────────
 * Proses kerja dari brief sampai deploy, ditampilkan sebagai tahapan
 * bernomor dengan garis konektor vertikal.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import styles from './Workflow.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

const STEPS = [
  {
    number: '01',
    phase: 'Understand',
    title: 'Brief & Discovery',
    body: 'Memahami konteks, tujuan, dan batasan sebelum menyentuh kode atau desain. Pertanyaan yang tepat di awal menghemat revisi di akhir.',
    tags: ['Research', 'Stakeholder Alignment', 'Scope Definition'],
  },
  {
    number: '02',
    phase: 'Define',
    title: 'Architecture & Design',
    body: 'Merancang struktur sistem dan visual secara bersamaan — bukan desain dulu baru kode, tapi keduanya saling menginformasikan sejak awal.',
    tags: ['System Design', 'Wireframe', 'Component Mapping'],
  },
  {
    number: '03',
    phase: 'Build',
    title: 'Implementation',
    body: 'Eksekusi dengan prioritas pada kejelasan kode dan komponen yang bisa di-maintain. Iterasi cepat, review berkala.',
    tags: ['Frontend', 'API Integration', 'Motion Implementation'],
  },
  {
    number: '04',
    phase: 'Validate',
    title: 'Review & Refinement',
    body: 'Testing lintas device dan kondisi — edge case, loading state, aksesibilitas. Polesan terakhir sebelum rilis.',
    tags: ['QA', 'Accessibility', 'Performance Audit'],
  },
  {
    number: '05',
    phase: 'Ship',
    title: 'Deploy & Handoff',
    body: 'Rilis ke production dengan dokumentasi yang cukup untuk tim selanjutnya. Kerja selesai bukan saat selesai dibangun, tapi saat bisa di-maintain.',
    tags: ['CI/CD', 'Documentation', 'Knowledge Transfer'],
  },
];

// ── Animation variants ────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const STEP_ITEM = {
  hidden: { opacity: 0, x: -16 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function Workflow() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="workflow-heading">
      <div className={styles.inner}>
        {/* Section header */}
        <div className={styles.header}>
          <span className={`${styles.eyebrow} font-mono`}>WORKFLOW</span>
          <h2 id="workflow-heading" className={`${styles.heading} font-zzz`}>
            Dari brief<br />sampai deploy<span className={styles.dot}>.</span>
          </h2>
        </div>

        {/* Steps */}
        <motion.ol
          className={styles.steps}
          variants={CONTAINER}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
          aria-label="Tahapan workflow"
        >
          {STEPS.map((step, index) => (
            <motion.li
              key={step.number}
              className={styles.step}
              variants={STEP_ITEM}
            >
              {/* Left: number + connector line */}
              <div className={styles.stepLeft} aria-hidden="true">
                <div className={styles.stepDot}>
                  <span className={`${styles.stepNumber} font-mono`}>{step.number}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={styles.connector} />
                )}
              </div>

              {/* Right: content */}
              <div className={styles.stepContent}>
                <span className={`${styles.stepPhase} font-mono`}>{step.phase}</span>
                <h3 className={`${styles.stepTitle} font-zzz`}>{step.title}</h3>
                <p className={`${styles.stepBody} font-body`}>{step.body}</p>
                <div className={styles.tags}>
                  {step.tags.map((tag) => (
                    <span key={tag} className={`${styles.tag} font-mono`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
