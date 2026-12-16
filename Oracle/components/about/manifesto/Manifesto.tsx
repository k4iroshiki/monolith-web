"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import { AsciiField } from "./AsciiField";
import styles from "./Manifesto.module.css";

const GLOW_WIDTH_PX = 250;
type LineIndex = 0 | 1 | 2;

interface ManifestoLine {
  prefix: string;
  keyword: string;
  suffix: string;
}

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

function LineText({ line }: { line: ManifestoLine }) {
  return (
    <>
      <WordTokens text={line.prefix} />
      <span className={styles.kwBracket} aria-hidden="true">
        [
      </span>
      <WordTokens text={line.keyword} isKeyword />
      <span className={styles.kwBracket} aria-hidden="true">
        ]
      </span>
      <WordTokens text={line.suffix} />
    </>
  );
}

export function Manifesto() {
  const { t } = useOracleTranslation();
  const prefersReduced = useReducedMotion();
  const m = t.aboutPage.manifesto;

  const [hoveredIdx, setHoveredIdx] = useState<LineIndex | null>(null);
  const [scrollIdx, setScrollIdx] = useState<LineIndex>(0);
  const [rail, setRail] = useState<{ top: number; height: number } | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glowRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const els = lineRefs.current.filter(Boolean) as HTMLDivElement[];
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

  const measureRail = useCallback((idx: LineIndex) => {
    const list = listRef.current;
    const shell = lineRefs.current[idx];
    if (!list || !shell) return;
    const listRect = list.getBoundingClientRect();
    const shellRect = shell.getBoundingClientRect();
    setRail({ top: shellRect.top - listRect.top, height: shellRect.height });
  }, []);

  useEffect(() => {
    if (hoveredIdx === null) return;
    measureRail(hoveredIdx);
    const handleResize = () => measureRail(hoveredIdx);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [hoveredIdx, measureRail]);

  const activeMode: LineIndex = hoveredIdx ?? scrollIdx;

  const moveGlow = (idx: LineIndex, clientX: number, target: HTMLElement) => {
    const glowEl = glowRefs.current[idx];
    if (!glowEl) return;
    const rect = target.getBoundingClientRect();
    const localX = clientX - rect.left;
    glowEl.style.transform = `translateX(${localX - GLOW_WIDTH_PX / 2}px)`;
  };

  return (
    <section id="manifesto" className={styles.section} aria-labelledby="manifesto-heading">
      <div className={styles.rail}>
        <AsciiField mode={activeMode} />

        <div className={styles.content}>
          <div className={styles.proseColumn}>
            <div className={`${styles.sectionHeader} font-mono`}>
              <span className={styles.sectionNumber}>{m.sectionNumber}</span>
              <h2 id="manifesto-heading" className={styles.sectionLabel}>
                {m.label}
              </h2>
            </div>

            <div className={styles.statementList} ref={listRef}>
              <span className={styles.railTrack} aria-hidden="true">
                <span
                  className={`${styles.railSegment} ${rail ? styles.railSegmentVisible : ""}`}
                  style={rail ? { top: rail.top, height: rail.height } : undefined}
                />
              </span>

              {m.lines.map((line, index) => {
                const idx = (index === 0 || index === 1 || index === 2 ? index : 0) as LineIndex;
                const isActive = hoveredIdx === idx;
                const isFaded = hoveredIdx !== null && !isActive;
                const shellClass = [
                  styles.lineShell,
                  isFaded ? styles.outline : "",
                  isFaded ? styles.faded : "",
                  isActive ? styles.active : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <motion.div
                    key={index}
                    ref={(el) => {
                      lineRefs.current[idx] = el;
                    }}
                    data-para-index={idx}
                    className={shellClass}
                    onMouseEnter={(event) => {
                      setHoveredIdx(idx);
                      moveGlow(idx, event.clientX, event.currentTarget);
                    }}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onMouseMove={(event) =>
                      moveGlow(idx, event.clientX, event.currentTarget)
                    }
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <span
                      ref={(el) => {
                        glowRefs.current[idx] = el;
                      }}
                      className={styles.lineGlow}
                      aria-hidden="true"
                    />

                    <span className={`${styles.lineIndex} font-mono`}>
                      {`0${idx + 1}`}
                    </span>

                    <div className={styles.lineStack}>
                      <p className={styles.lineText}>
                        <LineText line={line} />
                      </p>
                    </div>
                  </motion.div>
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
