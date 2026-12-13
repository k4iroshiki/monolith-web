"use client";

import { motion, useReducedMotion } from "framer-motion";

interface SplitTextProps {
  id?: string;
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  inView?: boolean;
}

const LONG_TITLE_CHAR_THRESHOLD = 42;
const LONG_TITLE_WORD_THRESHOLD = 6;

/**
 * Animates short titles character-by-character (~25ms step, capped at ~1s)
 * and automatically switches to word-by-word animation for longer titles.
 * Keeps words unbroken across lines and preserves full text for screen readers.
 */
export function SplitText({
  id,
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  inView = false,
}: SplitTextProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  const words = text.split(/\s+/).filter(Boolean);
  const isLongTitle =
    text.length > LONG_TITLE_CHAR_THRESHOLD || words.length > LONG_TITLE_WORD_THRESHOLD;

  if (isLongTitle) {
    const wordStep = words.length > 0 ? Math.min(0.055, 0.7 / words.length) : 0.045;
    return (
      <Tag id={id} className={className} aria-label={text}>
        <span aria-hidden="true">
          {words.map((word, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              style={{ display: "inline-block", whiteSpace: "nowrap" }}
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? undefined : { opacity: 1, y: 0 }}
              whileInView={inView ? { opacity: 1, y: 0 } : undefined}
              viewport={inView ? { once: true, amount: "some" } : undefined}
              transition={{
                duration: 0.3,
                delay: delay + idx * wordStep,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
              {idx < words.length - 1 ? "\u00A0" : null}
            </motion.span>
          ))}
        </span>
      </Tag>
    );
  }

  const totalChars = words.reduce((acc, w) => acc + w.length, 0);
  const step = totalChars > 0 ? Math.min(0.025, 0.95 / totalChars) : 0.025;
  let charCursor = 0;

  return (
    <Tag id={id} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((word, wordIdx) => {
          const letters = Array.from(word);
          const wordStart = charCursor;
          charCursor += letters.length;

          return (
            <span
              key={`${word}-${wordIdx}`}
              style={{ display: "inline-block", whiteSpace: "nowrap" }}
            >
              {letters.map((char, charIdx) => {
                const charDelay = delay + (wordStart + charIdx) * step;
                return (
                  <motion.span
                    key={charIdx}
                    style={{ display: "inline-block" }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={inView ? undefined : { opacity: 1, y: 0 }}
                    whileInView={inView ? { opacity: 1, y: 0 } : undefined}
                    viewport={inView ? { once: true, amount: "some" } : undefined}
                    transition={{
                      duration: 0.28,
                      delay: charDelay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {char}
                  </motion.span>
                );
              })}
              {wordIdx < words.length - 1 ? "\u00A0" : null}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}

interface WordRevealProps {
  id?: string;
  text: string;
  as?: "p" | "span" | "div";
  className?: string;
  delay?: number;
  inView?: boolean;
}

/**
 * Animates supporting copy word-by-word using transform/opacity only.
 */
export function WordReveal({
  id,
  text,
  as: Tag = "p",
  className = "",
  delay = 0,
  inView = false,
}: WordRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  const words = text.split(/\s+/).filter(Boolean);
  const step = words.length > 0 ? Math.min(0.028, 0.65 / words.length) : 0.025;

  return (
    <Tag id={id} className={className} aria-label={text}>
      <span aria-hidden="true">
        {words.map((word, idx) => (
          <motion.span
            key={`${word}-${idx}`}
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? undefined : { opacity: 1, y: 0 }}
            whileInView={inView ? { opacity: 1, y: 0 } : undefined}
            viewport={inView ? { once: true, amount: "some" } : undefined}
            transition={{
              duration: 0.26,
              delay: delay + idx * step,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : null}
          </motion.span>
        ))}
      </span>
    </Tag>
  );
}
