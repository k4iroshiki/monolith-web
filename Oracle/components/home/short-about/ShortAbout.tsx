"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitBranch, Layers, PenLine } from "lucide-react";
import { GridLine } from "@/components/layout/grid/GridLine";
import { SplitText, WordReveal } from "@/components/motion/SplitText";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./ShortAbout.module.css";

const PILLARS = [
  {
    icon: PenLine,
    label: "Engineering Notes",
    desc: "Architecture decisions, tradeoffs, and postmortems written while the context is still sharp.",
  },
  {
    icon: Layers,
    label: "Design Process",
    desc: "From grid studies to shipped interfaces — visual thinking documented step by step.",
  },
  {
    icon: GitBranch,
    label: "Build Log",
    desc: "Continuous notes from active systems, experiments, and personal releases.",
  },
] as const;

export function ShortAbout() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();

  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.rail}>
        <div className={styles.grid}>
          {/* Left: Intro + AETHER link */}
          <div className={styles.leftCell}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.125rem" }}>
              <div>
                <span className={`${styles.eyebrow} font-mono`}>ABOUT</span>
                <h2 id="about-heading" className={styles.headline}>
                  <SplitText
                    as="span"
                    text="Built in public,"
                    className={`${styles.headlineLine} font-display`}
                    inView
                  />
                  <SplitText
                    as="span"
                    text="written to last."
                    className={`${styles.headlineAccent} font-instrument`}
                    inView
                    delay={0.08}
                  />
                </h2>
              </div>

              <WordReveal
                as="p"
                text="ORACLE is Kairoshi's personal engineering journal and news log — capturing real decisions, design systems, and lessons from building products."
                className={styles.body}
                inView
              />
            </div>

            <motion.div
              className={styles.ctaRow}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <a
                href="https://kairoshi.dev"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaPrimary}
              >
                <span>Explore AETHER Portfolio</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <Link href="/about" className={styles.ctaSecondary}>
                <span>About ORACLE</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            className={styles.verticalDivider}
          />

          {/* Right: Pillars */}
          <div className={styles.rightCell} role="list">
            {PILLARS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className={styles.pillar} role="listitem">
                <div className={styles.pillarHeader}>
                  <span className={styles.pillarIcon} aria-hidden="true">
                    <Icon size={15} strokeWidth={1.75} />
                  </span>
                  <span className={`${styles.pillarLabel} font-mono`}>{label}</span>
                </div>
                <p className={styles.pillarDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
