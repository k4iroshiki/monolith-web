"use client";

import { motion } from "framer-motion";
import { fadeUpVariants, staggerContainerVariants } from "@/lib/motion";
import { cn } from "@/utils";

// ── FadeUp ────────────────────────────────────────────────────────────────────

interface FadeUpProps {
  children: React.ReactNode;
  className?: string;
  /** Delay tambahan sebelum animasi mulai (seconds) */
  delay?: number;
  /** Jarak translateY awal (px) */
  distance?: number;
  /** Nonaktifkan animasi */
  disabled?: boolean;
}

/**
 * FadeUp — wrapper animasi entrance fade + translate up.
 * Dipakai untuk heading, paragraf, dan elemen konten umum.
 */
export function FadeUp({
  children,
  className,
  delay = 0,
  distance = 16,
  disabled = false,
}: FadeUpProps) {
  if (disabled) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.2,
        ease: [0.16, 1, 0.3, 1],
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

// ── Stagger Container ─────────────────────────────────────────────────────────

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  /** Delay antar child (seconds) */
  staggerDelay?: number;
  /** Delay sebelum stagger mulai (seconds) */
  delayChildren?: number;
}

/**
 * Stagger — container yang menganimasikan children secara berurutan.
 * Anak-anak harus menggunakan FadeUpItem atau motion.div dengan variants.
 */
export function Stagger({
  children,
  className,
  staggerDelay = 0.08,
  delayChildren = 0.1,
}: StaggerProps) {
  return (
    <motion.div
      className={cn(className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: staggerDelay, delayChildren },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * FadeUpItem — child langsung dari Stagger.
 * Mewarisi variants dari parent Stagger.
 */
export function FadeUpItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={cn(className)} variants={fadeUpVariants}>
      {children}
    </motion.div>
  );
}

// ── StaggerList — shorthand untuk list items ──────────────────────────────────

export function StaggerList({
  items,
  className,
  itemClassName,
  renderItem,
}: {
  items: unknown[];
  className?: string;
  itemClassName?: string;
  renderItem: (item: unknown, index: number) => React.ReactNode;
}) {
  return (
    <Stagger className={className}>
      {items.map((item, i) => (
        <FadeUpItem key={i} className={itemClassName}>
          {renderItem(item, i)}
        </FadeUpItem>
      ))}
    </Stagger>
  );
}
