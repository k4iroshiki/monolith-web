'use client';

/**
 * ContactCTA — Blog/components/about/contact-cta
 * ─────────────────────────────────────────────────────────────────────────────
 * Penutup halaman About. Teks ajakan + tombol GET IN TOUCH.
 * Menggunakan Button dari @kairoshi/ui.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@kairoshi/ui';
import styles from './ContactCTA.module.css';

// ── Animation ─────────────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function ContactCTA() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="cta-heading">
      {/* Background accent elements */}
      <div className={styles.bgGlowLeft} aria-hidden="true" />
      <div className={styles.bgGlowRight} aria-hidden="true" />
      <div className={styles.bgGrid} aria-hidden="true" />

      {/* Top border rule */}
      <div className={styles.topRule} aria-hidden="true" />

      <motion.div
        className={styles.inner}
        variants={CONTAINER}
        initial="hidden"
        animate={isInView ? 'show' : 'hidden'}
      >
        {/* Eyebrow */}
        <motion.span
          className={`${styles.eyebrow} font-mono`}
          variants={ITEM}
        >
          GET IN TOUCH
        </motion.span>

        {/* Heading */}
        <motion.h2
          id="cta-heading"
          className={`${styles.heading} font-zzz`}
          variants={ITEM}
        >
          Punya project<br />
          untuk didiskusikan<span className={styles.dot}>?</span>
        </motion.h2>

        {/* Subtext */}
        <motion.p
          className={`${styles.subtext} font-body`}
          variants={ITEM}
        >
          Saya terbuka untuk freelance, kolaborasi, dan diskusi ide.
          Kirim pesan — saya biasanya merespons dalam 24 jam.
        </motion.p>

        {/* Actions */}
        <motion.div className={styles.actions} variants={ITEM}>
          <Button
            variant="primary"
            size="lg"
            shape="square"
            rightIcon={<ArrowUpRight size={16} aria-hidden="true" />}
            onClick={() => {
              window.location.href = 'https://kairoshi.dev/contact';
            }}
          >
            Start a Conversation
          </Button>

          <Button
            variant="outline"
            size="lg"
            shape="square"
            onClick={() => {
              window.location.href = 'mailto:hello@kairoshi.dev';
            }}
          >
            Email Langsung
          </Button>
        </motion.div>

        {/* Availability note */}
        <motion.div
          className={`${styles.availNote} font-mono`}
          variants={ITEM}
        >
          <span className={styles.availDot} aria-hidden="true" />
          <span>Open for Work — Available for new projects</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
