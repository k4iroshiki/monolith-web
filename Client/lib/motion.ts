import type { Variants, Transition } from "framer-motion";

// ── Easing Curves ─────────────────────────────────────────────────────────────
// Sesuai DESIGN-SYSTEM.md §3.1 Motion Token Table

export const ease = {
  bootReveal:     [0.76, 0, 0.24, 1] as const,
  snappyEntrance: [0.16, 1, 0.3, 1] as const,
  microHover:     [0.25, 1, 0.5, 1] as const,
  exit:           [0.4, 0, 1, 1] as const,
} as const;

// ── Duration (seconds) ────────────────────────────────────────────────────────

export const duration = {
  bootReveal:     0.4,
  snappyEntrance: 0.2,
  microHover:     0.15,
  exit:           0.18,
} as const;

// ── Transitions ───────────────────────────────────────────────────────────────

export const transition = {
  snappy: {
    duration: duration.snappyEntrance,
    ease: ease.snappyEntrance,
  } satisfies Transition,

  exit: {
    duration: duration.exit,
    ease: ease.exit,
  } satisfies Transition,

  micro: {
    duration: duration.microHover,
    ease: ease.microHover,
  } satisfies Transition,

  boot: {
    duration: duration.bootReveal,
    ease: ease.bootReveal,
  } satisfies Transition,
} as const;

// ── Reusable Variants ─────────────────────────────────────────────────────────

/** Fade up — entrance standar elemen konten */
export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transition.snappy,
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: transition.exit,
  },
};

/** Fade in — simple opacity entrance */
export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: transition.snappy,
  },
  exit: {
    opacity: 0,
    transition: transition.exit,
  },
};

/** Reveal dari kiri — clip-path sweep */
export const revealLeftVariants: Variants = {
  hidden: { clipPath: "inset(0 100% 0 0)" },
  visible: {
    clipPath: "inset(0 0% 0 0)",
    transition: { duration: 0.6, ease: ease.bootReveal },
  },
};

/** Stagger container — untuk grid/list items */
export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

/** Slide in dari kanan — untuk Detail Panel */
export const slideInRightVariants: Variants = {
  hidden: { x: "100%", opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: transition.snappy,
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: transition.exit,
  },
};

/** Scale up — untuk modal/overlay */
export const scaleUpVariants: Variants = {
  hidden: { scale: 0.96, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: transition.snappy,
  },
  exit: {
    scale: 0.96,
    opacity: 0,
    transition: transition.exit,
  },
};

/** CRT boot reveal — khusus hero */
export const crtBootVariants: Variants = {
  hidden: {
    opacity: 0,
    scaleY: 0.02,
    scaleX: 1.1,
    filter: "brightness(3)",
  },
  visible: {
    opacity: 1,
    scaleY: 1,
    scaleX: 1,
    filter: "brightness(1)",
    transition: {
      duration: duration.bootReveal,
      ease: ease.bootReveal,
    },
  },
};
