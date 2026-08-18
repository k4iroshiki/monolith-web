'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Featured.module.css';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FeaturedArticle {
  title: string;
  excerpt: string;
  category: 'Development' | 'Design';
  status: 'RESOLVED' | 'ONGOING';
  date: string;
  slug: string;
  coverImage?: string;
}

interface FeaturedProps {
  articles?: FeaturedArticle[];
  autoplayInterval?: number;
  enableAutoplay?: boolean;
}

// ─── Static mock data (replaced by real API data when available) ──────────────

const MOCK_ARTICLES: FeaturedArticle[] = [
  {
    title: 'Rethinking the Monorepo: How We Unified Three Apps Without Turborepo',
    excerpt:
      'The trade-offs of npm workspaces over orchestration tools — what we gained in simplicity, and what we had to handle ourselves.',
    category: 'Development',
    status: 'RESOLVED',
    date: 'Aug 12',
    slug: '/articles/monorepo-npm-workspaces',
  },
  {
    title: 'Designing a Badge System That Actually Communicates State',
    excerpt:
      'Two independent color axes, one coherent visual language. How dual-axis badge design prevents ambiguity at a glance.',
    category: 'Design',
    status: 'RESOLVED',
    date: 'Jul 28',
    slug: '/articles/dual-axis-badge-system',
  },
  {
    title: 'NestJS Module Boundaries: Keeping Server Logic From Bleeding',
    excerpt:
      'A practical guide to enforcing strict module separation in a NestJS API that serves multiple front-ends simultaneously.',
    category: 'Development',
    status: 'ONGOING',
    date: 'Aug 5',
    slug: '/articles/nestjs-module-boundaries',
  },
];

// ─── Placeholder Pattern (SVG, bukan kotak abu polos) ─────────────────────────

function PlaceholderPattern({ category }: { category: FeaturedArticle['category'] }) {
  const accentColor = category === 'Development' ? '#5C6BC0' : '#8676D9';
  const bgColor =
    category === 'Development'
      ? 'rgba(92,107,192,0.08)'
      : 'rgba(134,118,217,0.08)';

  return (
    <div className={styles.placeholder} style={{ backgroundColor: bgColor }}>
      <svg
        className={styles.placeholderSvg}
        viewBox="0 0 480 360"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={i * 60}
            y1={0}
            x2={i * 60}
            y2={360}
            stroke={accentColor}
            strokeOpacity={0.08}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={i * 60}
            x2={480}
            y2={i * 60}
            stroke={accentColor}
            strokeOpacity={0.08}
            strokeWidth={1}
          />
        ))}
        <rect
          x={168}
          y={108}
          width={144}
          height={144}
          rx={10}
          fill="none"
          stroke={accentColor}
          strokeOpacity={0.2}
          strokeWidth={1}
        />
        <rect
          x={192}
          y={132}
          width={96}
          height={96}
          rx={6}
          fill={accentColor}
          fillOpacity={0.1}
          stroke={accentColor}
          strokeOpacity={0.35}
          strokeWidth={1}
        />
        <circle cx={240} cy={180} r={8} fill={accentColor} fillOpacity={0.5} />
      </svg>
    </div>
  );
}

// ─── Badges ───────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: FeaturedArticle['status'] }) {
  return (
    <span className={`${styles.badge} ${styles[`badge--${status.toLowerCase()}`]} font-mono`}>
      {status}
    </span>
  );
}

function CategoryBadge({ category }: { category: FeaturedArticle['category'] }) {
  return (
    <span
      className={`${styles.badge} ${styles[`badge--${category.toLowerCase()}`]} font-mono`}
    >
      {category}
    </span>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface FeaturedCardProps {
  article: FeaturedArticle;
  onPrev?: () => void;
  onNext?: () => void;
  showTapZones?: boolean;
}

function FeaturedCard({ article, onPrev, onNext, showTapZones }: FeaturedCardProps) {
  return (
    <div className={styles.card}>
      {/* Image side */}
      <div className={styles.cardImage}>
        {article.coverImage ? (
          <img
            src={article.coverImage}
            alt=""
            className={styles.cardImg}
            loading="lazy"
          />
        ) : (
          <PlaceholderPattern category={article.category} />
        )}
        <div className={styles.cardImageOverlay} aria-hidden="true" />

        {/* Mobile tap zones — hanya aktif di layar sempit, menggantikan panah mengambang */}
        {showTapZones && (
          <>
            <button
              type="button"
              className={`${styles.imageTapZone} ${styles.imageTapZonePrev}`}
              onClick={onPrev}
              aria-label="Previous featured article"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.imageTapZone} ${styles.imageTapZoneNext}`}
              onClick={onNext}
              aria-label="Next featured article"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Content side */}
      <div className={styles.cardContent}>
        <div className={styles.badgeRow}>
          <CategoryBadge category={article.category} />
          <StatusBadge status={article.status} />
        </div>

        <h3 className={`${styles.cardTitle} font-zzz`}>{article.title}</h3>

        <p className={`${styles.cardExcerpt} font-body`}>{article.excerpt}</p>

        <div className={styles.cardFooter}>
          <time className={`${styles.cardDate} font-mono`}>{article.date}</time>

          <Link
            href={article.slug}
            className={styles.cardCta}
            id={`read-article-${article.slug.replace(/\//g, '-').replace(/^-/, '')}`}
          >
            <span>Read article</span>
            <ArrowRight size={15} className={styles.cardCtaIcon} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Featured({
  articles = MOCK_ARTICLES,
  autoplayInterval = 6000,
  enableAutoplay = true,
}: FeaturedProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const count = articles.length;
  const multiSlide = count > 1;

  const goTo = useCallback(
    (index: number, dir: 1 | -1 = 1) => {
      setDirection(dir);
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  const goPrev = useCallback(() => {
    goTo(activeIndex - 1, -1);
  }, [activeIndex, goTo]);

  const goNext = useCallback(() => {
    goTo(activeIndex + 1, 1);
  }, [activeIndex, goTo]);

  useEffect(() => {
    if (!enableAutoplay || !multiSlide || isPaused) return;

    timerRef.current = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoplayInterval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [enableAutoplay, multiSlide, isPaused, autoplayInterval, count]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    },
    [goPrev, goNext]
  );

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '6%' : '-6%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { duration: 0.48, ease: [0.76, 0, 0.24, 1] },
        opacity: { duration: 0.28, ease: 'easeOut' },
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-4%' : '4%',
      opacity: 0,
      transition: {
        x: { duration: 0.32, ease: [0.4, 0, 1, 1] },
        opacity: { duration: 0.2, ease: 'easeIn' },
      },
    }),
  };

  const sectionVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.09, delayChildren: 0.05 },
    },
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] },
    },
  };

  return (
    <section
      className={styles.section}
      aria-labelledby="featured-heading"
      onKeyDown={handleKeyDown}
    >
      <div className={styles.topRule} aria-hidden="true" />

      <motion.div
        className={styles.inner}
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div className={styles.header} variants={fadeUp}>
          <span className={`${styles.eyebrow} font-mono`}>FEATURED</span>
          <h2 id="featured-heading" className={`${styles.sectionTitle} font-zzz`}>
            Featured story
          </h2>
        </motion.div>

        <motion.div
          className={styles.carouselShell}
          variants={fadeUp}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {multiSlide && (
            <button
              className={`${styles.navBtn} ${styles.navBtnPrev}`}
              onClick={goPrev}
              aria-label="Previous featured article"
              id="featured-prev"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
          )}

          <div
            className={styles.viewport}
            aria-live="polite"
            aria-atomic="true"
          >
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={activeIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className={styles.slide}
              >
                <FeaturedCard
                  article={articles[activeIndex]}
                  onPrev={goPrev}
                  onNext={goNext}
                  showTapZones={multiSlide}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {multiSlide && (
            <button
              className={`${styles.navBtn} ${styles.navBtnNext}`}
              onClick={goNext}
              aria-label="Next featured article"
              id="featured-next"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          )}
        </motion.div>

        {multiSlide && (
          <motion.div
            className={styles.dots}
            role="tablist"
            aria-label="Featured articles navigation"
            variants={fadeUp}
          >
            {articles.map((_, i) => (
              <button
                key={i}
                role="tab"
                className={`${styles.dot} ${i === activeIndex ? styles.dotActive : ''}`}
                onClick={() => goTo(i, i > activeIndex ? 1 : -1)}
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={i === activeIndex}
                id={`featured-dot-${i}`}
              />
            ))}
          </motion.div>
        )}
      </motion.div>

      <div className={styles.bottomRule} aria-hidden="true" />
    </section>
  );
}