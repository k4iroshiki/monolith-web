"use client";

import { motion } from "framer-motion";
import { cn } from "@/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Arah reveal */
  direction?: "left" | "right" | "up" | "down";
  delay?: number;
}

const clipPathMap = {
  left:  { hidden: "inset(0 100% 0 0)",  visible: "inset(0 0% 0 0)" },
  right: { hidden: "inset(0 0 0 100%)",  visible: "inset(0 0 0 0%)" },
  up:    { hidden: "inset(100% 0 0 0)",  visible: "inset(0% 0 0 0)" },
  down:  { hidden: "inset(0 0 100% 0)",  visible: "inset(0 0 0% 0)" },
} as const;

/**
 * Reveal — clip-path sweep animation.
 * Dipakai untuk judul besar, section headers, dan gambar.
 */
export function Reveal({
  children,
  className,
  direction = "left",
  delay = 0,
}: RevealProps) {
  const { hidden, visible } = clipPathMap[direction];

  return (
    <motion.div
      className={cn("overflow-hidden", className)}
      initial={{ clipPath: hidden }}
      whileInView={{ clipPath: visible }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.6,
        ease: [0.77, 0, 0.18, 1],
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

// ── TextReveal — animasi teks karakter per karakter ───────────────────────────

interface TextRevealProps {
  text: string;
  className?: string;
  charClassName?: string;
  delay?: number;
  staggerDelay?: number;
}

/**
 * TextReveal — animasi teks dengan setiap karakter muncul satu per satu.
 * Dipakai untuk hero headline atau judul utama section.
 */
export function TextReveal({
  text,
  className,
  charClassName,
  delay = 0,
  staggerDelay = 0.03,
}: TextRevealProps) {
  return (
    <motion.span
      className={cn("inline-flex flex-wrap", className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay, delayChildren: delay } },
      }}
    >
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          className={cn("inline-block", charClassName)}
          variants={{
            hidden: { y: "100%", opacity: 0 },
            visible: { y: 0, opacity: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } },
          }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}
