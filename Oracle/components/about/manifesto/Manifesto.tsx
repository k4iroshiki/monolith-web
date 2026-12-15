"use client";

import { motion, useReducedMotion } from "framer-motion";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Manifesto.module.css";

export function Manifesto() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const m = t.aboutPage.manifesto;

  return (
    <section id="manifesto" className={styles.section} aria-labelledby="manifesto-heading">
      <div className={styles.rail}>
        <div className={styles.inner}>
          <div className={`${styles.sectionHeader} font-mono`}>
            <span className={styles.sectionNumber}>{m.sectionNumber}</span>
            <h2 id="manifesto-heading" className={styles.sectionLabel}>
              {m.label}
            </h2>
          </div>

          <div className={styles.statementList}>
            {m.lines.map((line, index) => (
              <motion.p
                key={index}
                className={styles.statementLine}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <span>{line.prefix}</span>
                <motion.span
                  className={styles.keyword}
                  initial={
                    prefersReduced
                      ? false
                      : { color: "var(--color-text-muted)" }
                  }
                  whileInView={{ color: "var(--color-text-primary)" }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.55,
                    delay: 0.2 + index * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {line.keyword}
                </motion.span>
                <span>{line.suffix}</span>
              </motion.p>
            ))}
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
