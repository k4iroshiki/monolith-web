'use client';

/**
 * FAQ — Blog/components/about/faq
 * ─────────────────────────────────────────────────────────────────────────────
 * Pertanyaan umum dengan accordion expand/collapse.
 * AnimatePresence untuk exit animation jawaban.
 */

import { useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import styles from './FAQ.module.css';

// ── Data ──────────────────────────────────────────────────────────────────────

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'Apakah kamu menerima project freelance?',
    answer:
      'Ya, saya terbuka untuk project freelance dan kolaborasi. Status saya saat ini Open for Work. Hubungi saya dulu untuk diskusi scope dan timeline sebelum kita putuskan apakah cocok.',
  },
  {
    question: 'Berapa lama biasanya sebuah project selesai?',
    answer:
      'Bergantung kompleksitas. Landing page atau web sederhana: 1–2 minggu. Web application dengan backend: 4–8 minggu. Saya selalu memberikan estimasi yang realistis di awal setelah memahami scope penuh.',
  },
  {
    question: 'Stack apa yang kamu gunakan untuk project baru?',
    answer:
      'Default stack saya: Next.js + TypeScript di frontend, NestJS + PostgreSQL di backend, Figma untuk desain. Tapi saya fleksibel — kalau project sudah punya stack yang berjalan, saya bisa menyesuaikan.',
  },
  {
    question: 'Apakah kamu juga bisa mengerjakan desain UI/UX?',
    answer:
      'Ya. Saya mengerjakan desain dan development, baik terpisah maupun sebagai satu paket. Untuk desain saya bekerja di Figma dengan pendekatan design system dari awal.',
  },
  {
    question: 'Bagaimana proses kolaborasi jarak jauh?',
    answer:
      'Saya terbiasa bekerja remote. Brief via email/chat, check-in berkala di Figma atau staging environment, dan update rutin sesuai milestone yang disepakati. Tidak perlu meeting setiap hari.',
  },
  {
    question: 'Apakah kamu menyediakan revisi?',
    answer:
      'Ya, revisi termasuk dalam setiap project. Jumlah putaran revisi disepakati di awal tergantung scope. Revisi di luar scope awal akan dibahas terpisah.',
  },
];

// ── Row component ─────────────────────────────────────────────────────────────

function FAQRow({
  item,
  isOpen,
  onToggle,
  id,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
  id: string;
}) {
  return (
    <div className={styles.row} data-open={isOpen || undefined}>
      <button
        className={styles.trigger}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={id}
      >
        <span className={`${styles.question} font-body`}>{item.question}</span>
        <span className={styles.icon} aria-hidden="true">
          {isOpen ? <Minus size={14} /> : <Plus size={14} />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={id}
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            className={styles.answerWrapper}
          >
            <p className={`${styles.answer} font-body`}>{item.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function FAQ() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px 0px' });
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section ref={ref} className={styles.section} aria-labelledby="faq-heading">
      <div className={styles.inner}>
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        >
          <span className={`${styles.eyebrow} font-mono`}>FAQ</span>
          <h2 id="faq-heading" className={`${styles.heading} font-zzz`}>
            Pertanyaan<br />umum<span className={styles.dot}>.</span>
          </h2>
          <p className={`${styles.subtext} font-body`}>
            Hal-hal yang sering ditanyakan sebelum memulai kolaborasi.
          </p>
        </motion.div>

        {/* Accordion list */}
        <motion.div
          className={styles.accordion}
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        >
          {FAQS.map((item, index) => (
            <FAQRow
              key={index}
              id={`faq-answer-${index}`}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => toggle(index)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
