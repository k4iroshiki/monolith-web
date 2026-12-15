"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Process.module.css";

export function Process() {
  const { t } = useOracleTranslation();
  const pr = t.aboutPage.process;
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 60%"],
  });

  return (
    <section
      ref={sectionRef}
      id="process"
      className={styles.section}
      aria-labelledby="process-heading"
    >
      <div className={styles.rail}>
        <div className={styles.headerCell}>
          <div className={`${styles.sectionMeta} font-mono`}>
            <span className={styles.sectionNumber}>{pr.sectionNumber}</span>
            <span className={styles.sectionLabel}>{pr.label}</span>
          </div>
          <h2 id="process-heading" className={`${styles.heading} font-display`}>
            {pr.heading}
          </h2>
        </div>

        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.progressTrack} aria-hidden="true">
          <motion.div
            className={styles.progressFill}
            style={{ scaleX: prefersReduced ? 1 : scrollYProgress }}
          />
        </div>

        <ol className={styles.stepsGrid}>
          {pr.steps.map((step, idx) => (
            <li key={step.number} className={styles.stepWrapper}>
              <div className={styles.stepCell}>
                <span className={`${styles.stepNumber} font-mono`}>
                  {step.number}
                </span>
                <h3 className={`${styles.stepTitle} font-display`}>
                  {step.title}
                </h3>
                <p className={styles.stepDesc}>{step.description}</p>
              </div>

              {idx < pr.steps.length - 1 && (
                <GridLine
                  orientation="vertical"
                  origin="top"
                  delay={0.08 * (idx + 1)}
                  className={styles.verticalDivider}
                />
              )}
            </li>
          ))}
        </ol>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
