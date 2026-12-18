"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION } from "./tokens";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  duration = MOTION.duration.base,
  y = 8,
  className,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{
        duration: prefersReduced ? MOTION.duration.fast : duration,
        delay: prefersReduced ? 0 : delay,
        ease: MOTION.ease.outExpo,
      }}
    >
      {children}
    </motion.div>
  );
}
