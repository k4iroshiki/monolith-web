"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText } from "@/components/motion/SplitText";
import styles from "./Featured.module.css";

export interface FeaturedArticle {
  id: string;
  title: string;
  excerpt: string;
  category: "Development" | "Creativity";
  status: "RESOLVED" | "ONGOING" | "ACTIVE";
  date: string;
  slug: string;
  coverImage?: string | null;
}

interface FeaturedProps {
  articles: FeaturedArticle[];
  autoplayInterval?: number;
  enableAutoplay?: boolean;
}

export function Featured({
  articles,
  autoplayInterval = 6500,
  enableAutoplay = true,
}: FeaturedProps) {
  const prefersReduced = useReducedMotion();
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

  const goPrev = useCallback(() => goTo(activeIndex - 1, -1), [activeIndex, goTo]);
  const goNext = useCallback(() => goTo(activeIndex + 1, 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!enableAutoplay || !multiSlide || isPaused || prefersReduced) return;
    timerRef.current = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoplayInterval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [enableAutoplay, multiSlide, isPaused, prefersReduced, autoplayInterval, count]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") goPrev();
    if (e.key === "ArrowRight") goNext();
  };

  const current = articles[activeIndex];
  if (!current) return null;

  return (
    <section
      id="featured"
      className={styles.section}
      aria-labelledby="featured-heading"
      onKeyDown={handleKeyDown}
    >
      <div className={styles.rail}>
        <div className={styles.headerRow}>
          <div>
            <span className={`${styles.eyebrow} font-mono`}>FEATURED</span>
            <SplitText
              id="featured-heading"
              as="h2"
              text="Featured Story"
              className={`${styles.sectionTitle} font-display`}
              inView
            />
          </div>

          {multiSlide && (
            <div className={styles.controls}>
              <span className={`${styles.counter} font-mono`} aria-live="polite">
                {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                className={styles.navBtn}
                onClick={goPrev}
                aria-label="Previous featured article"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.navBtn}
                onClick={goNext}
                aria-label="Next featured article"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <div
          className={styles.viewport}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={current.id}
              custom={direction}
              initial={prefersReduced ? false : { opacity: 0, x: direction > 0 ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, x: direction > 0 ? -12 : 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={styles.cardGrid}
            >
              {/* Left: Media */}
              <div className={styles.mediaCell}>
                {current.coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.coverImage}
                      alt=""
                      className={styles.cardImg}
                      loading="lazy"
                    />
                    <div className={styles.mediaTint} aria-hidden="true" />
                  </>
                ) : (
                  <div className={styles.placeholder} aria-hidden="true">
                    <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
                      <rect
                        x="18"
                        y="18"
                        width="104"
                        height="104"
                        stroke="currentColor"
                        strokeOpacity="0.22"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r="22"
                        stroke="currentColor"
                        strokeOpacity="0.35"
                      />
                    </svg>
                  </div>
                )}
              </div>

              <GridLine
                orientation="vertical"
                origin="top"
                className={styles.verticalDivider}
              />

              {/* Right: Content */}
              <div className={styles.contentCell}>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className={styles.metaRow}>
                    <span className={`${styles.metaTag} font-mono`}>{current.category}</span>
                    <span className={`${styles.metaStatus} font-mono`}>{current.status}</span>
                  </div>

                  <h3 className={`${styles.cardTitle} font-display`}>{current.title}</h3>
                  <p className={styles.cardExcerpt}>{current.excerpt}</p>
                </div>

                <div className={styles.cardFooter}>
                  <time className={`${styles.cardDate} font-mono`}>{current.date}</time>
                  <Link href={`/articles/${current.slug}`} className={styles.readLink}>
                    <span>Read article</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {multiSlide && (
          <div className={styles.dotsBar} role="tablist" aria-label="Featured articles">
            {articles.map((art, i) => (
              <button
                key={art.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Slide ${i + 1}: ${art.title}`}
                onClick={() => goTo(i, i > activeIndex ? 1 : -1)}
                className={`${styles.dot} ${i === activeIndex ? styles.dotActive : ""}`}
              />
            ))}
          </div>
        )}

        <GridLine orientation="horizontal" origin="right" />
      </div>
    </section>
  );
}
