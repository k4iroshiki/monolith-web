"use client";

import { motion, useReducedMotion } from "framer-motion";
import styles from "./GridLine.module.css";

type Orientation = "horizontal" | "vertical";
type Origin = "left" | "right" | "top" | "bottom";

interface GridLineProps {
  orientation?: Orientation;
  origin?: Origin;
  delay?: number;
  duration?: number;
  className?: string;
}

const ORIGIN_CLASS: Record<Origin, string> = {
  left: styles.originLeft,
  right: styles.originRight,
  top: styles.originTop,
  bottom: styles.originBottom,
};

export function GridLine({
  orientation = "horizontal",
  origin = orientation === "horizontal" ? "left" : "top",
  delay = 0,
  duration = 0.55,
  className = "",
}: GridLineProps) {
  const prefersReduced = useReducedMotion();
  const isHorizontal = orientation === "horizontal";

  if (prefersReduced) {
    return (
      <div
        aria-hidden="true"
        className={`${styles.line} ${isHorizontal ? styles.horizontal : styles.vertical} ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      className={`${styles.line} ${isHorizontal ? styles.horizontal : styles.vertical} ${ORIGIN_CLASS[origin]} ${className}`}
      initial={isHorizontal ? { scaleX: 0, opacity: 0.4 } : { scaleY: 0, opacity: 0.4 }}
      whileInView={isHorizontal ? { scaleX: 1, opacity: 1 } : { scaleY: 1, opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    />
  );
}
