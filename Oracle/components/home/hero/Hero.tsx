"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText, WordReveal } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Hero.module.css";

export interface HeroEntry {
  title: string;
  excerpt: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  coverImage?: string | null;
}

export interface HeroNextEntry {
  title: string;
  slug: string;
}

interface HeroProps {
  entry: HeroEntry | null;
  nextEntry?: HeroNextEntry | null;
}

export function Hero({ entry, nextEntry }: HeroProps) {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();

  const data: HeroEntry = entry ?? {
    title: t.hero.fallbackTitle,
    excerpt: t.hero.fallbackExcerpt,
    slug: "",
    category: t.hero.fallbackCategory,
    date: t.hero.fallbackDate,
    readTime: t.hero.fallbackReadTime,
    coverImage: null,
  };
  const readHref = data.slug ? `/articles/${data.slug}` : "/articles";

  return (
    <section id="hero" className={styles.section} aria-labelledby="hero-heading">
      <div className={styles.rail}>
        <div className={styles.auroraLayer} aria-hidden="true">
          <div className={styles.auroraRibbonOne} />
          <div className={styles.auroraRibbonTwo} />
          <div className={styles.auroraRibbonThree} />
          <div className={styles.grainOverlay} />
        </div>

        <div className={styles.grid}>
          <div className={styles.leftColumn}>
            <div className={`${styles.metaCell} font-mono`}>
              <span>{data.category}</span>
              <time className={styles.metaDate}>{data.date}</time>
            </div>

            <GridLine orientation="horizontal" origin="left" delay={0.05} />

            <div className={styles.mainCell}>
              <SplitText
                id="hero-heading"
                as="h1"
                text={data.title}
                className={`${styles.headline} font-display`}
                delay={0.35}
              />

              <WordReveal
                as="p"
                text={data.excerpt}
                className={styles.excerpt}
                delay={0.65}
              />

              <motion.div
                className={styles.ctaRow}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href={readHref} className={styles.ctaPrimary}>
                  <span>{data.slug ? t.hero.readArticle : t.hero.exploreArticles}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/articles" className={styles.ctaSecondary}>
                  <span>{t.hero.allArticles}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </motion.div>
            </div>

            <GridLine orientation="horizontal" origin="left" delay={0.12} />

            <div className={`${styles.bottomCell} font-mono`}>
              <span className={styles.readTime}>{data.readTime}</span>

              {nextEntry ? (
                <Link href={`/articles/${nextEntry.slug}`} className={styles.nextLink}>
                  <span>{t.hero.nextLabel}</span>
                  <span className={styles.nextTitle}>{nextEntry.title}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/articles" className={styles.nextLink}>
                  <span>{t.hero.browseArchive}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            duration={0.6}
            className={styles.verticalDivider}
          />

          <div className={styles.rightCell}>
            <motion.div
              style={{ width: "100%", height: "100%" }}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                href={readHref}
                className={styles.coverFrame}
                aria-label={data.title}
              >
                {data.coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.coverImage}
                      alt=""
                      className={styles.coverImg}
                    />
                    <div className={styles.coverDuotone} aria-hidden="true" />
                  </>
                ) : (
                  <div className={styles.coverFallback} aria-hidden="true">
                    <svg width="180" height="180" viewBox="0 0 180 180" fill="none">
                      <rect
                        x="24"
                        y="24"
                        width="132"
                        height="132"
                        stroke="currentColor"
                        strokeOpacity="0.18"
                      />
                      <line
                        x1="24"
                        y1="90"
                        x2="156"
                        y2="90"
                        stroke="currentColor"
                        strokeOpacity="0.14"
                      />
                      <line
                        x1="90"
                        y1="24"
                        x2="90"
                        y2="156"
                        stroke="currentColor"
                        strokeOpacity="0.14"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r="26"
                        stroke="currentColor"
                        strokeOpacity="0.28"
                      />
                    </svg>
                  </div>
                )}
              </Link>
            </motion.div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.15} />
      </div>
    </section>
  );
}
