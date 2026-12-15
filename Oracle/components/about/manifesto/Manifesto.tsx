"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import { AsciiField } from "./AsciiField";
import styles from "./Manifesto.module.css";

function WordTokens({
  text,
  isKeyword = false,
}: {
  text: string;
  isKeyword?: boolean;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          {word ? (
            <span
              className={`${styles.word} ${isKeyword ? styles.keyword : ""}`}
            >
              {word}
            </span>
          ) : null}
          {idx < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export function Manifesto() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const m = t.aboutPage.manifesto;

  const [hoveredIdx, setHoveredIdx] = useState<0 | 1 | 2 | null>(null);
  const [scrollIdx, setScrollIdx] = useState<0 | 1 | 2>(0);
  const paraRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const els = paraRefs.current.filter(Boolean) as HTMLParagraphElement[];
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-para-index"));
            if (idx === 0 || idx === 1 || idx === 2) {
              setScrollIdx(idx);
            }
          }
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: 0.1 },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeMode: 0 | 1 | 2 = hoveredIdx ?? scrollIdx;

  return (
    <section id="manifesto" className={styles.section} aria-labelledby="manifesto-heading">
      <div className={styles.rail}>
        {/* Section-level background ASCII field (no border, no card) */}
        <AsciiField mode={activeMode} />

        <div className={styles.content}>
          <div className={styles.proseColumn}>
            <div className={`${styles.sectionHeader} font-mono`}>
              <span className={styles.sectionNumber}>{m.sectionNumber}</span>
              <h2 id="manifesto-heading" className={styles.sectionLabel}>
                {m.label}
              </h2>
            </div>

            <div className={styles.statementList}>
              {m.lines.map((line, index) => {
                const idx = (index === 0 || index === 1 || index === 2 ? index : 0) as 0 | 1 | 2;
                return (
                  <motion.p
                    key={index}
                    ref={(el) => {
                      paraRefs.current[idx] = el;
                    }}
                    data-para-index={idx}
                    className={styles.statementLine}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <WordTokens text={line.prefix} />
                    <WordTokens text={line.keyword} isKeyword />
                    <WordTokens text={line.suffix} />
                  </motion.p>
                );
              })}
            </div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
