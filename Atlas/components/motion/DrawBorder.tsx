"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MOTION } from "./tokens";
import styles from "./DrawBorder.module.css";

interface DrawBorderProps {
  delay?: number;
  duration?: number;
  radius?: number;
  className?: string;
}

export function DrawBorder({
  delay = 0,
  duration = MOTION.duration.slow,
  radius = 2,
  className,
}: DrawBorderProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return null;

  return (
    <svg
      aria-hidden="true"
      className={className ? `${styles.svg} ${className}` : styles.svg}
    >
      <motion.rect
        x="0.5"
        y="0.5"
        width="calc(100% - 1px)"
        height="calc(100% - 1px)"
        rx={radius}
        ry={radius}
        pathLength={1}
        className={styles.rect}
        initial={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.85 }}
        animate={{ strokeDashoffset: 0, opacity: 0 }}
        transition={{
          strokeDashoffset: {
            duration,
            delay,
            ease: MOTION.ease.outExpo,
          },
          opacity: {
            duration: MOTION.duration.base,
            delay: delay + duration * 0.85,
            ease: MOTION.ease.outExpo,
          },
        }}
      />
    </svg>
  );
}
