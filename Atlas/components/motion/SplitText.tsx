"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MOTION } from "./tokens";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "span" | "p";
  delay?: number;
  disabled?: boolean;
  className?: string;
}

const MAX_ANIMATED_CHARS = 60;
const MAX_TOTAL_DURATION = 0.6;

export function SplitText({
  text,
  as = "h1",
  delay = 0,
  disabled = false,
  className,
}: SplitTextProps) {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  if (disabled || prefersReduced || text.length > MAX_ANIMATED_CHARS) {
    return (
      <Tag className={className} aria-label={text}>
        {text}
      </Tag>
    );
  }

  const charCount = Math.max(text.replace(/\s+/g, "").length, 1);
  const perCharDelay = Math.min(
    MOTION.stagger.char,
    (MAX_TOTAL_DURATION - MOTION.duration.base) / charCount
  );

  const words = text.split(" ");
  let runningIndex = 0;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, wordIdx) => {
        const chars = Array.from(word);
        const wordStart = runningIndex;
        runningIndex += chars.length;

        return (
          <span
            key={`${word}-${wordIdx}`}
            aria-hidden="true"
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
          >
            {chars.map((char, charIdx) => (
              <motion.span
                key={`${wordStart + charIdx}-${char}`}
                style={{ display: "inline-block" }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: MOTION.duration.base,
                  delay: delay + (wordStart + charIdx) * perCharDelay,
                  ease: MOTION.ease.outExpo,
                }}
              >
                {char}
              </motion.span>
            ))}
            {wordIdx < words.length - 1 ? "\u00A0" : null}
          </span>
        );
      })}
    </Tag>
  );
}
