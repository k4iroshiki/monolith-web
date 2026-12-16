"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText, WordReveal } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import { HeroSigil } from "./HeroSigil";
import styles from "./AboutHero.module.css";

export function AboutHero() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const h = t.aboutPage.hero;

  return (
    <section id="about-hero" className={styles.section} aria-labelledby="about-hero-heading">
      <div className={styles.rail}>
        {/* Multi-blob blurred aurora from bottom-left + blended vertical monolith slit */}
        <div className={styles.auroraBackdrop} aria-hidden="true">
          <div className={styles.auroraBlobOne} />
          <div className={styles.auroraBlobTwo} />
          <div className={styles.auroraBlobThree} />
          <div className={styles.monolithSlit} />
        </div>

        <div className={styles.grid}>
          <div className={`${styles.metaCell} font-mono`}>
            <span>{h.eyebrow}</span>
            <span className={styles.metaTag}>{h.metaTag}</span>
          </div>

          <GridLine orientation="horizontal" origin="left" delay={0.05} className={styles.litLine} />

          <div className={styles.mainCell}>
            <div className={styles.columns}>
              <div className={styles.bottomLeftContent}>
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
                className={styles.scrollCueRow}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
              >
                <a href="#manifesto" className={`${styles.scrollCueLink} font-mono`}>
                  <span>{h.bottomLeft}</span>
                  <ArrowDown size={14} aria-hidden="true" />
                </a>
              </motion.div>
              </div>

              <div className={styles.sigilPanel}>
                <HeroSigil />
              </div>
            </div>
          </div>

          <GridLine orientation="horizontal" origin="left" delay={0.12} className={styles.litLine} />

          <div className={`${styles.bottomCell} font-mono`}>
            <span>{h.bottomEdition}</span>
            <span className={styles.bottomMuted}>{h.bottomRight}</span>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" delay={0.15} className={styles.litLine} />
      </div>
    </section>
  );
}
