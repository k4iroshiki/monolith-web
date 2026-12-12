'use client';

/**
 * Introduction — Blog/components/about/introduction
 * ─────────────────────────────────────────────────────────────────────────────
 * Hero pembuka halaman About. Menampilkan eyebrow label, judul besar,
 * deskripsi singkat, dan status badge — dengan staggered reveal animation
 * saat elemen masuk ke viewport.
 *
 * Token warna mengikuti design system:
 *   bg-base        #111216
 *   bg-surface     #17171B
 *   prima          #FD8A34  (eyebrow, accent garis)
 *   warm-silver    #E4E0DC  (teks pendukung)
 *   development    #5C6BC0  (Slate Indigo)
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Badge } from '@kairoshi/ui';
import styles from './Introduction.module.css';

// ── Animation variants ────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 24 },
  show:   {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function Introduction() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="about-heading">
      {/* Decorative left accent bar */}
      <div className={styles.accentBar} aria-hidden="true" />

      {/* Background grid lines */}
      <div className={styles.bgGrid} aria-hidden="true" />

      {/* Right-side glow */}
      <div className={styles.bgGlow} aria-hidden="true" />

      <motion.div
        className={styles.inner}
        variants={CONTAINER}
        initial="hidden"
        animate={isInView ? 'show' : 'hidden'}
      >
        {/* Eyebrow */}
        <motion.div className={styles.eyebrowRow} variants={ITEM}>
          <span className={`${styles.eyebrow} font-mono`}>PROFILE</span>
          <Badge intent="active" withDot>Open for Work</Badge>
        </motion.div>

        {/* Heading */}
        <motion.h1
          id="about-heading"
          className={`${styles.heading} font-zzz`}
          variants={ITEM}
          aria-label="Developer & Designer"
        >
          Developer
          <span className={styles.headingAccent}>.</span>
          <br />
          Designer
          <span className={styles.headingAccent}>.</span>
        </motion.h1>

        {/* Description */}
        <motion.p className={`${styles.description} font-body`} variants={ITEM}>
          Saya membangun sistem digital yang presisi — antarmuka yang terasa
          disengaja, interaksi yang ringan namun bermakna, dan struktur kode
          yang bisa diandalkan. Bekerja di persimpangan rekayasa dan desain
          dengan filosofi yang sederhana: setiap elemen harus punya alasan
          untuk hadir.
        </motion.p>

        {/* Meta strip */}
        <motion.div className={`${styles.metaStrip} font-mono`} variants={ITEM}>
          <span className={styles.metaItem}>
            <span className={styles.metaLabel}>Based in</span>
            <span className={styles.metaValue}>Indonesia</span>
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.metaItem}>
            <span className={styles.metaLabel}>Focus</span>
            <span className={styles.metaValue}>Frontend · Systems · Motion</span>
          </span>
          <span className={styles.metaDot} aria-hidden="true" />
          <span className={styles.metaItem}>
            <span className={styles.metaLabel}>Available</span>
            <span className={styles.metaValue}>Freelance & Collab</span>
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
