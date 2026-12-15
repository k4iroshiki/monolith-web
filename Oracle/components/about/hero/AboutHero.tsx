"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText, WordReveal } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./AboutHero.module.css";

export function AboutHero() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const h = t.aboutPage.hero;

  return (
    <section id="about-hero" className={styles.section} aria-labelledby="about-hero-heading">
      <div className={styles.rail}>
        <div className={styles.grid}>
          {/* Left: Editorial Masthead */}
          <div className={styles.leftColumn}>
            <div className={`${styles.metaCell} font-mono`}>
              <span>{h.eyebrow}</span>
              <span className={styles.metaTag}>{h.metaTag}</span>
            </div>

            <GridLine orientation="horizontal" origin="left" delay={0.05} />

            <div className={styles.mainCell}>
              <h1 id="about-hero-heading" className={styles.headline}>
                <SplitText
                  as="span"
                  text={h.titleMain}
                  className={`${styles.headlineMain} font-display`}
                  delay={0.18}
                />
                <SplitText
                  as="span"
                  text={h.titleAccent}
                  className={`${styles.headlineAccent} font-instrument`}
                  delay={0.42}
                />
              </h1>

              <WordReveal
                as="p"
                text={h.summary}
                className={styles.summary}
                delay={0.58}
              />

              <motion.div
                className={styles.ctaRow}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href="/articles" className={styles.ctaPrimary}>
                  <span>{h.ctaPrimary}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/series" className={styles.ctaSecondary}>
                  <span>{h.ctaSecondary}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </motion.div>
            </div>

            <GridLine orientation="horizontal" origin="left" delay={0.12} />

            <div className={`${styles.bottomCell} font-mono`}>
              <span>{h.bottomLeft}</span>
              <span className={styles.bottomMuted}>{h.bottomRight}</span>
            </div>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            delay={0.08}
            duration={0.6}
            className={styles.verticalDivider}
          />

          {/* Right: Pure CSS/SVG Vertical Monolith with Aurora Slit */}
          <div className={styles.rightCell}>
            <motion.div
              className={styles.monolithFrame}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role="img"
              aria-label={h.monolithAria}
            >
              <svg
                className={styles.monolithGridSvg}
                viewBox="0 0 360 440"
                fill="none"
                aria-hidden="true"
              >
                <line x1="180" y1="24" x2="180" y2="416" stroke="currentColor" strokeOpacity="0.1" />
                <line x1="48" y1="220" x2="312" y2="220" stroke="currentColor" strokeOpacity="0.08" />
                <rect x="64" y="48" width="232" height="344" stroke="currentColor" strokeOpacity="0.1" />
              </svg>

              {/* Thin vertical monolith slab */}
              <div className={styles.monolithSlab} aria-hidden="true">
                <div className={styles.monolithAuroraSlit}>
                  <div className={styles.auroraStream} />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.15} />
      </div>
    </section>
  );
}
