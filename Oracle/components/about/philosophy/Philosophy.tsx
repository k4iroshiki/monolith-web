'use client';

/**
 * Philosophy — Blog/components/about/philosophy
 * ─────────────────────────────────────────────────────────────────────────────
 * Prinsip kerja dan desain yang menjadi fondasi pendekatan.
 * Ditampilkan sebagai grid kartu prinsip dengan accent warna per prinsip.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import styles from './Philosophy.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

const PRINCIPLES = [
  {
    number: '01',
    title: 'Fungsi di atas dekorasi',
    body: 'Setiap elemen visual harus punya alasan struktural untuk hadir. Hiasan tanpa fungsi adalah noise — noise melemahkan fokus.',
    accent: 'var(--color-prima, #FD8A34)',
  },
  {
    number: '02',
    title: 'Presisi lebih dari kelengkapan',
    body: 'Fitur yang setengah jadi lebih merusak dari fitur yang tidak ada. Lebih baik satu hal yang bekerja sempurna daripada sepuluh hal yang bekerja cukup.',
    accent: 'var(--color-development, #5C6BC0)',
  },
  {
    number: '03',
    title: 'Motion sebagai bahasa',
    body: 'Animasi bukan lapisan estetik — ia adalah cara sistem berkomunikasi. Setiap transisi harus menegaskan perubahan state, bukan sekadar memperindah.',
    accent: 'var(--color-design, #8676D9)',
  },
  {
    number: '04',
    title: 'Sistem yang bisa dipercaya',
    body: 'Kode yang bagus adalah kode yang bisa dibaca dan dipelihara bulan depan. Abstraksi yang tepat waktu, konsistensi yang disiplin.',
    accent: 'var(--color-badge-active, #F5B942)',
  },
];

// ── Animation variants ────────────────────────────────────────────────────────

const CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const CARD = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

// ── Component ─────────────────────────────────────────────────────────────────

export function Philosophy() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px 0px' });

  return (
    <section ref={ref} className={styles.section} aria-labelledby="philosophy-heading">
      <div className={styles.inner}>
        {/* Section header */}
        <div className={styles.header}>
          <span className={`${styles.eyebrow} font-mono`}>PHILOSOPHY</span>
          <h2 id="philosophy-heading" className={`${styles.heading} font-zzz`}>
            Cara saya<br />bekerja<span className={styles.dot}>.</span>
          </h2>
          <p className={`${styles.subtext} font-body`}>
            Empat prinsip yang membentuk keputusan desain dan rekayasa saya
            setiap hari — dari pemilihan nama variabel sampai komposisi halaman.
          </p>
        </div>

        {/* Principles grid */}
        <motion.div
          className={styles.grid}
          variants={CONTAINER}
          initial="hidden"
          animate={isInView ? 'show' : 'hidden'}
        >
          {PRINCIPLES.map((p) => (
            <motion.article
              key={p.number}
              className={styles.card}
              variants={CARD}
              style={{ '--card-accent': p.accent } as React.CSSProperties}
            >
              <span className={`${styles.number} font-mono`}>{p.number}</span>
              <h3 className={`${styles.title} font-zzz`}>{p.title}</h3>
              <p className={`${styles.body} font-body`}>{p.body}</p>
              {/* Bottom accent rule */}
              <div className={styles.cardAccent} aria-hidden="true" />
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
